import https from "https";
import http from "http";
import tls from "tls";
import dns from "dns";
import { URL } from "url";

function normalizeUrl(input) {
  let url = input.trim();
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  return new URL(url);
}

function checkSSL(hostname) {
  return new Promise((resolve) => {
    const socket = tls.connect(443, hostname, { servername: hostname }, () => {
      const cert = socket.getPeerCertificate();
      socket.end();
      if (!cert || !cert.valid_to) {
        resolve({ valid: false, severity: "critical", message: "Could not retrieve SSL certificate" });
        return;
      }
      const validTo = new Date(cert.valid_to);
      const validFrom = new Date(cert.valid_from);
      const now = new Date();
      const daysUntilExpiry = Math.floor((validTo - now) / (1000 * 60 * 60 * 24));
      const isExpired = now > validTo;
      const isNotYetValid = now < validFrom;

      resolve({
        valid: !isExpired && !isNotYetValid,
        issuer: cert.issuer?.O || "Unknown",
        subject: cert.subject?.CN || hostname,
        validFrom: cert.valid_from,
        validTo: cert.valid_to,
        daysUntilExpiry,
        isExpired,
        isNotYetValid,
        protocol: socket.getProtocol(),
        severity: isExpired ? "critical" : daysUntilExpiry < 30 ? "high" : "pass",
        message: isExpired ? "SSL certificate has expired" : isNotYetValid ? "SSL certificate is not yet valid" : "SSL certificate is valid",
      });
    });
    socket.setTimeout(8000);
    socket.on("timeout", () => { socket.destroy(); resolve({ valid: false, severity: "high", message: "SSL connection timed out" }); });
    socket.on("error", (err) => { resolve({ valid: false, severity: "high", message: `SSL error: ${err.message}` }); });
  });
}

function checkHttpsRedirect(hostname) {
  return new Promise((resolve) => {
    const req = http.get(`http://${hostname}`, (res) => {
      const redirects = res.statusCode >= 300 && res.statusCode < 400;
      const location = res.headers.location || null;
      resolve({
        redirects: redirects && location?.startsWith("https"),
        statusCode: res.statusCode,
        location,
        severity: redirects && location?.startsWith("https") ? "pass" : "high",
        message: redirects && location?.startsWith("https") ? "HTTP redirects to HTTPS" : "HTTP does not redirect to HTTPS",
      });
      req.destroy();
    });
    req.setTimeout(8000, () => { req.destroy(); resolve({ redirects: false, severity: "medium", message: "HTTP request timed out" }); });
    req.on("error", () => { resolve({ redirects: false, severity: "medium", message: "Could not connect via HTTP" }); });
  });
}

function checkSecurityHeaders(headers) {
  const headerChecks = [
    { header: "Strict-Transport-Security", severity: "high", description: "Enforces HTTPS connections to the server", recommendation: "Add the header: Strict-Transport-Security: max-age=31536000; includeSubDomains" },
    { header: "Content-Security-Policy", severity: "high", description: "Prevents XSS, clickjacking, and other code injection attacks", recommendation: "Add a Content-Security-Policy header with appropriate directives (e.g., default-src 'self')" },
    { header: "X-Frame-Options", severity: "medium", description: "Protects against clickjacking attacks", recommendation: "Add the header: X-Frame-Options: DENY or SAMEORIGIN" },
    { header: "X-Content-Type-Options", severity: "medium", description: "Prevents MIME-type sniffing", recommendation: "Add the header: X-Content-Type-Options: nosniff" },
    { header: "X-XSS-Protection", severity: "low", description: "Enables browser XSS filtering", recommendation: "Add the header: X-XSS-Protection: 1; mode=block" },
    { header: "Referrer-Policy", severity: "low", description: "Controls how much referrer information is sent with requests", recommendation: "Add the header: Referrer-Policy: strict-origin-when-cross-origin" },
    { header: "Permissions-Policy", severity: "low", description: "Controls which browser features can be used", recommendation: "Add a Permissions-Policy header to restrict browser feature access" },
  ];

  return headerChecks.map((check) => {
    const headerLower = check.header.toLowerCase();
    const present = Object.keys(headers).some((h) => h.toLowerCase() === headerLower);
    return {
      ...check,
      present,
      message: present ? `${check.header} header is present` : `${check.header} header is missing`,
      severity: present ? "pass" : check.severity,
    };
  });
}

function checkServerInfo(headers) {
  const results = [];
  const serverHeader = Object.keys(headers).find((h) => h.toLowerCase() === "server");
  if (serverHeader && headers[serverHeader]) {
    results.push({
      header: "Server",
      value: headers[serverHeader],
      severity: "medium",
      message: `Server header exposes server information: "${headers[serverHeader]}"`,
      recommendation: "Remove or obfuscate the Server header to prevent information disclosure",
    });
  }
  const poweredBy = Object.keys(headers).find((h) => h.toLowerCase() === "x-powered-by");
  if (poweredBy && headers[poweredBy]) {
    results.push({
      header: "X-Powered-By",
      value: headers[poweredBy],
      severity: "medium",
      message: `X-Powered-By header exposes technology: "${headers[poweredBy]}"`,
      recommendation: "Remove the X-Powered-By header to prevent technology disclosure",
    });
  }
  return results;
}

function checkCookies(headers) {
  const setCookie = headers["set-cookie"];
  if (!setCookie) return [{ severity: "info", message: "No cookies set on initial page load" }];
  const cookies = Array.isArray(setCookie) ? setCookie : [setCookie];
  return cookies.map((cookie) => {
    const issues = [];
    if (!/;\s*secure/i.test(cookie)) issues.push("missing Secure flag");
    if (!/;\s*httponly/i.test(cookie)) issues.push("missing HttpOnly flag");
    if (!/;\s*samesite/i.test(cookie)) issues.push("missing SameSite attribute");
    const name = cookie.split("=")[0].trim();
    return {
      name,
      severity: issues.length > 1 ? "medium" : issues.length === 1 ? "low" : "pass",
      message: issues.length ? `Cookie "${name}": ${issues.join(", ")}` : `Cookie "${name}" has proper security flags`,
      issues,
    };
  });
}

function checkDNS(hostname) {
  return new Promise((resolve) => {
    const results = [];
    let pending = 2;
    const done = () => { if (--pending === 0) resolve(results); };

    dns.resolveTxt(hostname, (err, records) => {
      const flat = (records || []).flat();
      const spf = flat.some((r) => r.startsWith("v=spf1"));
      results.push({
        check: "SPF Record",
        present: spf,
        severity: spf ? "pass" : "medium",
        message: spf ? "SPF record is configured" : "No SPF record found",
        recommendation: spf ? null : "Add an SPF record to prevent email spoofing",
      });
      done();
    });

    dns.resolveTxt(`_dmarc.${hostname}`, (err, records) => {
      const flat = (records || []).flat();
      const dmarc = flat.some((r) => r.startsWith("v=DMARC1"));
      results.push({
        check: "DMARC Record",
        present: dmarc,
        severity: dmarc ? "pass" : "medium",
        message: dmarc ? "DMARC record is configured" : "No DMARC record found",
        recommendation: dmarc ? null : "Add a DMARC record to prevent email spoofing",
      });
      done();
    });
  });
}

function fetchPage(url) {
  const mod = url.protocol === "https:" ? https : http;
  return new Promise((resolve) => {
    const req = mod.get(url.href, { headers: { "User-Agent": "PehraScannerBot/1.0" } }, (res) => {
      let body = "";
      res.on("data", (chunk) => { body += chunk; if (body.length > 200000) { req.destroy(); resolve({ headers: res.headers, body: body.slice(0, 200000), statusCode: res.statusCode }); } });
      res.on("end", () => resolve({ headers: res.headers, body, statusCode: res.statusCode }));
    });
    req.setTimeout(10000, () => { req.destroy(); resolve(null); });
    req.on("error", () => resolve(null));
  });
}

function analyzeContent(body) {
  const results = [];
  if (/http:\/\/[^"'\s]+\.(js|css|png|jpg|gif)/i.test(body)) {
    results.push({ severity: "medium", message: "Mixed content detected: HTTP resources loaded on HTTPS page", recommendation: "Change all resource URLs to use HTTPS" });
  }
  if (/<form[^>]*action\s*=\s*["']http:\/\//i.test(body)) {
    results.push({ severity: "high", message: "Insecure form action: form submits data over HTTP", recommendation: "Change form action URLs to use HTTPS" });
  }
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const emails = body.match(emailRegex);
  if (emails && emails.length > 0) {
    results.push({ severity: "low", message: `${emails.length} email address(es) exposed in page source`, recommendation: "Obfuscate email addresses to prevent harvesting" });
  }
  return results;
}

function calculateScore(vulnerabilities, passedChecks) {
  let score = 100;
  for (const v of vulnerabilities) {
    if (v.severity === "critical") score -= 25;
    else if (v.severity === "high") score -= 15;
    else if (v.severity === "medium") score -= 8;
    else if (v.severity === "low") score -= 3;
  }
  score += passedChecks.length * 2;
  return Math.max(0, Math.min(100, score));
}

function getGrade(score) {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

export async function scanWebsite(req, res) {
  const { url: inputUrl } = req.body;
  if (!inputUrl) return res.status(400).json({ error: "URL is required" });

  let parsedUrl;
  try {
    parsedUrl = normalizeUrl(inputUrl);
  } catch {
    return res.status(400).json({ error: "Invalid URL format" });
  }

  const hostname = parsedUrl.hostname;
  const startTime = Date.now();

  try {
    const [ssl, httpsRedirect, pageData, dnsResults] = await Promise.all([
      checkSSL(hostname),
      checkHttpsRedirect(hostname),
      fetchPage(parsedUrl),
      checkDNS(hostname),
    ]);

    const headers = pageData?.headers || {};
    const securityHeaders = checkSecurityHeaders(headers);
    const serverInfo = checkServerInfo(headers);
    const cookies = checkCookies(headers);
    const contentAnalysis = pageData?.body ? analyzeContent(pageData.body) : [];

    const vulnerabilities = [];
    const passedChecks = [];

    if (ssl.severity !== "pass") vulnerabilities.push(ssl); else passedChecks.push(ssl);
    if (httpsRedirect.severity !== "pass") vulnerabilities.push(httpsRedirect); else passedChecks.push(httpsRedirect);
    securityHeaders.forEach((h) => { if (h.severity !== "pass") vulnerabilities.push(h); else passedChecks.push(h); });
    serverInfo.forEach((s) => vulnerabilities.push(s));
    cookies.forEach((c) => { if (c.severity !== "pass" && c.severity !== "info") vulnerabilities.push(c); else if (c.severity === "pass") passedChecks.push(c); });
    dnsResults.forEach((d) => { if (d.severity !== "pass") vulnerabilities.push(d); else passedChecks.push(d); });
    contentAnalysis.forEach((c) => vulnerabilities.push(c));

    const score = calculateScore(vulnerabilities, passedChecks);
    const grade = getGrade(score);
    const duration = Date.now() - startTime;

    const summary = { critical: 0, high: 0, medium: 0, low: 0, passed: passedChecks.length };
    vulnerabilities.forEach((v) => { if (summary[v.severity] !== undefined) summary[v.severity]++; });

    res.json({
      url: parsedUrl.href,
      hostname,
      scanDate: new Date().toISOString(),
      scanDuration: `${duration}ms`,
      score,
      grade,
      summary,
      ssl,
      httpsRedirect,
      securityHeaders,
      serverInfo,
      cookies,
      dns: dnsResults,
      contentAnalysis,
      vulnerabilities,
      passedChecks,
    });
  } catch (err) {
    res.status(500).json({ error: `Could not reach the website: ${err.message}. Please check the URL and try again.` });
  }
}
