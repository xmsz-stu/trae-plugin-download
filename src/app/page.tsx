"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  const [url, setUrl] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError("");
      setDownloadUrl("");

      // 从URL中提取itemName
      const urlObj = new URL(url);
      const itemName = urlObj.searchParams.get("itemName");
      if (!itemName) {
        throw new Error("无效的插件URL，请确保URL包含itemName参数");
      }

      // 分割itemName
      const [fieldA, fieldB] = itemName.split(".");
      if (!fieldA || !fieldB) {
        throw new Error("无效的itemName格式");
      }

      // 获取最新版本信息
      const response = await fetch(
        "https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery",
        {
          method: "POST",
          headers: {
            accept:
              "application/json;api-version=7.2-preview.1;excludeUrls=true",
            "content-type": "application/json",
          },
          body: JSON.stringify({
            filters: [
              {
                criteria: [
                  {
                    filterType: 7,
                    value: `${fieldA}.${fieldB}`,
                  },
                ],
                pageSize: 1,
                pageNumber: 1,
              },
            ],
            flags: 2151,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("获取版本信息失败");
      }

      const data = await response.json();
      const version = data.results[0]?.extensions[0]?.versions[0]?.version;

      if (!version) {
        throw new Error("无法获取插件版本信息");
      }

      // 生成下载链接
      const downloadLink = `https://marketplace.visualstudio.com/_apis/public/gallery/publishers/${fieldA}/vsextensions/${fieldB}/${version}/vspackage`;
      setDownloadUrl(downloadLink);
    } catch (err) {
      setError(err instanceof Error ? err.message : "处理请求时发生错误");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>VSCode插件下载助手</CardTitle>
          <CardDescription>
            输入VSCode插件市场的URL，获取插件下载链接
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="请输入插件URL，例如：https://marketplace.visualstudio.com/items?itemName=example.plugin"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={loading}
              />
              <Button onClick={handleSubmit} disabled={!url || loading}>
                {loading ? "处理中..." : "获取下载链接"}
              </Button>
            </div>

            {error && <div className="text-red-500 text-sm">{error}</div>}

            {downloadUrl && (
              <div className="p-4 bg-muted rounded-lg">
                <p className="mb-2 font-medium">下载链接已生成：</p>
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:underline break-all"
                >
                  {downloadUrl}
                </a>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
