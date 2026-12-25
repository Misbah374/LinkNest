import { isIP, type LookupFunction } from "node:net";
import {request as httpRequest, type IncomingMessage} from "node:http";
import {request as httpsRequest} from "node:https";

type ValidatedAddress = {
    address: string;
    family: 4 | 6;
};

type SafeResponse = {
    statusCode: number;
    location: string | null;
};

const safeHttpRequest = (url: URL, addresses: ValidatedAddress[], method: "HEAD" | "GET" = "HEAD", timeoutMs = 5000): Promise<SafeResponse> => {
    return new Promise((resolve, reject) => {
        const selectedAddress = addresses[0];

        if (!selectedAddress) {
            reject(new Error("No validated IP address available"));
            return;
        }

        const hostname = url.hostname.replace(/^\[|\]$/g, "");

        // Use only the already validated IP address.
        
        const pinnedLookup: LookupFunction = (_hostname, options, callback) => {
            if (options && typeof options === "object" && options.all) {
                callback(null, [{ address: selectedAddress.address, family: selectedAddress.family}]);
            } else {
                callback(null, selectedAddress.address, selectedAddress.family);
            }
        };

        const requestOptions = {signal: AbortSignal.timeout(timeoutMs), hostname, port: url.port || undefined, path: `${url.pathname}${url.search}`, method, agent: false, lookup: pinnedLookup, family: selectedAddress.family};

        const handleResponse = (response: IncomingMessage) => {
            const result: SafeResponse = { statusCode: response.statusCode ?? 0, location: response.headers.location ?? null};
            // We only need response headers, not the body.
            resolve(result);
            response.destroy();
        };

        const request = url.protocol === "https:" ? httpsRequest({...requestOptions, servername: isIP(hostname) ? undefined : hostname}, handleResponse):httpRequest(requestOptions, handleResponse);

        request.setTimeout(timeoutMs, () => {
            request.destroy(new Error("Request timed out"));
        });

        request.on("error", reject);

        request.end();
    });
};

export default safeHttpRequest;
