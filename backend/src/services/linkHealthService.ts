import Link from "../models/Link";
import validateURL from "../utils/validateURL";
import safeHttpRequest from "../utils/safeHttpRequest";

const MAX_REDIRECTS = 5;

const REDIRECT_STATUSES = new Set([
    301, 302, 303, 307, 308
]);

const checkLinkHealth = async (linkId: string) => {
    const link = await Link.findById(linkId);
    if (!link) {throw new Error("Link not found");}

    let lastStatusCode: number | null = null;

    try {
        let currentURL = new URL(link.originalURL);

        // FTP and other protocols are not supported
        // by our HTTP health checker.
        if (!["http:", "https:"].includes(currentURL.protocol)) {
        link.healthStatus = "unknown";
        link.httpStatusCode = null;
        link.lastCheckedAt = new Date();

        await link.save();
        return link;
        }

        let redirectCount = 0;

        while (true) {
            // Validate every destination, including redirects.
            const validated = await validateURL(currentURL.href);

            // Send request using validated IP addresses.
            let response = await safeHttpRequest(
                validated.url,
                validated.addresses,
                "HEAD"
            );

            if (response.statusCode === 405 || response.statusCode === 501) {
                response = await safeHttpRequest(
                    validated.url,
                    validated.addresses,
                    "GET"
                );
            }

            lastStatusCode = response.statusCode;

            // Stop if this is not a redirect.
            if (!REDIRECT_STATUSES.has(response.statusCode)) {break;}
            // A redirect without Location cannot be followed.
            if (!response.location) {break;}
            // Enforce redirect limit.
            if (redirectCount >= MAX_REDIRECTS) {
                throw new Error("Maximum redirect limit exceeded");
            }
            // Resolve relative or absolute redirect URL.
            currentURL = new URL(
                response.location,
                validated.url
            );
            redirectCount++;
        }
        // Classify final response.
        if (lastStatusCode === 404 || lastStatusCode === 410) {
            link.healthStatus = "broken";
        } 
        else if (lastStatusCode !== null && lastStatusCode >= 200 && lastStatusCode < 300) { link.healthStatus = "healthy"; }
        else if (lastStatusCode === 401 || lastStatusCode === 403 || lastStatusCode === 429) {
            // Server is reachable, but access is restricted.
            link.healthStatus = "healthy";
        }
        else {
            link.healthStatus = "unreachable";
        }
        link.httpStatusCode = lastStatusCode;
    } 
    catch (error) {
        //console.error("Link health check failed:", error);
        link.healthStatus = "unreachable";
        link.httpStatusCode = lastStatusCode;
    }

    link.lastCheckedAt = new Date();
    await link.save();
    return link;
};

export default checkLinkHealth;
