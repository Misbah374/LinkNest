
import ipaddr from "ipaddr.js";
import { lookup } from "node:dns/promises";

type ValidatedAddress = {
  address: string;
  family: 4 | 6;
};

type ValidatedURL = {
  url: URL;
  addresses: ValidatedAddress[];
};

const validateURL = async (url: string): Promise<ValidatedURL> => {
  let parsedURL: URL;

  // 1. Validate URL syntax
  try {
    parsedURL = new URL(url);
  } catch {
    throw new Error("Invalid URL");
  }

  // 2. Allow only HTTP and HTTPS
  if (!["http:", "https:"].includes(parsedURL.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are supported");
  }

  // 3. Reject embedded credentials
  if (parsedURL.username || parsedURL.password) {
    throw new Error("URLs containing credentials are not allowed");
  }

  const hostname = parsedURL.hostname
    .replace(/^\[|\]$/g, "")
    .replace(/\.$/, "")
    .toLowerCase();

  // 4. Block localhost
  if (hostname === "localhost" || hostname.endsWith(".localhost")) {
    throw new Error("Localhost URLs are not allowed");
  }

  // 5. Resolve hostname into IP addresses
  let addresses: ValidatedAddress[];

  try {
    if (ipaddr.isValid(hostname)) {
      const address = ipaddr.parse(hostname);

      addresses = [{
        address: address.toString(),
        family: address.kind() === "ipv4" ? 4 : 6
      }];
    } else {
      const resolved = await lookup(hostname, {
        all: true,
        verbatim: true
      });

      addresses = resolved.map(item => ({
        address: item.address,
        family: item.family as 4 | 6
      }));
    }
  } catch {
    throw new Error("Unable to resolve hostname");
  }

  // 6. Reject empty DNS results
  if (addresses.length === 0) {
    throw new Error("Hostname has no IP addresses");
  }

  // 7. Validate every resolved IP
  for (const item of addresses) {
    const address = ipaddr.parse(item.address);

    if (address.range() !== "unicast") {
      throw new Error(
        "Private or reserved IP addresses are not allowed"
      );
    }
  }

  return {
    url: parsedURL,
    addresses
  };
};

export default validateURL;
