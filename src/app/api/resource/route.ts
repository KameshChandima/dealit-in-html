import { NextResponse, type NextRequest } from "next/server";
import { createReadStream, promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

export const runtime = "nodejs";

const EXTENSION_MIME_MAP: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".pdf": "application/pdf",
};

const getSecret = () => {
    const secret = process.env.RESOURCE_SECRET;
    if (!secret) {
        throw new Error("RESOURCE_SECRET is not set");
    }
    return secret;
};

const sign = (payload: string, secret: string) =>
    crypto.createHmac("sha256", secret).update(payload).digest("hex");

const isSafeFilename = (file: string) => {
    if (!file) return false;
    if (file.includes("/")) return false;
    if (file.includes("\\")) return false;
    if (file.includes("..")) return false;
    return path.basename(file) === file;
};

const unauthorized = () =>
    new NextResponse("Unauthorized", {
        status: 401,
    });

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const file = searchParams.get("file") ?? "";
    const token = searchParams.get("token") ?? "";
    const expiresParam = searchParams.get("expires") ?? "";

    if (!isSafeFilename(file)) {
        return unauthorized();
    }

    const expires = Number.parseInt(expiresParam, 10);
    if (!Number.isFinite(expires)) {
        return unauthorized();
    }

    if (Date.now() > expires) {
        return unauthorized();
    }

    let expectedToken: string;
    try {
        const secret = getSecret();
        expectedToken = sign(`${file}:${expires}`, secret);
    } catch {
        return unauthorized();
    }

    const tokenBuffer = Buffer.from(token);
    const expectedBuffer = Buffer.from(expectedToken);
    if (tokenBuffer.length !== expectedBuffer.length) {
        return unauthorized();
    }

    if (!crypto.timingSafeEqual(tokenBuffer, expectedBuffer)) {
        return unauthorized();
    }

    const assetPath = path.join(process.cwd(), "private-assets", file);

    try {
        await fs.access(assetPath);
    } catch {
        return new NextResponse("Not Found", { status: 404 });
    }

    const stream = createReadStream(assetPath);
    const ext = path.extname(file).toLowerCase();
    const contentType = EXTENSION_MIME_MAP[ext] ?? "application/octet-stream";

    return new NextResponse(stream as unknown as BodyInit, {
        headers: {
            "Cache-Control": "no-store, no-cache, must-revalidate",
            "Content-Disposition": "inline",
            "X-Content-Type-Options": "nosniff",
            Pragma: "no-cache",
            "Content-Type": contentType,
        },
    });
}
