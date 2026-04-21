import "server-only";
import crypto from "crypto";

const getSecret = () => {
    const secret = process.env.RESOURCE_SECRET;
    if (!secret) {
        throw new Error("RESOURCE_SECRET is not set");
    }
    return secret;
};

export function signResource(filename: string): string {
    const expires = Date.now() + 30_000;
    const secret = getSecret();
    const payload = `${filename}:${expires}`;
    const token = crypto.createHmac("sha256", secret).update(payload).digest("hex");

    const params = new URLSearchParams({
        file: filename,
        token,
        expires: expires.toString(),
    });

    return `/api/resource?${params.toString()}`;
}
