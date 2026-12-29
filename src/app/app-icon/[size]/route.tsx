import { appIcon } from "@/lib/share-picture";

export const dynamicParams = false;
export const generateStaticParams = () => [{ size: "180" }, { size: "192" }, { size: "512" }];

export async function GET(_: Request, { params }: RouteContext<"/app-icon/[size]">) {
  return appIcon(Number((await params).size));
}
