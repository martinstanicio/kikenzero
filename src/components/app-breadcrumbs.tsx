"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";

import { allNavigationItems } from "@/app/navigation";
import { useBreadcrumb } from "@/components/breadcrumb-provider";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ScrollArea } from "@/components/ui/scroll-area";

type Crumb = {
  name: string;
  href: string;
};

function getCrumbs(pathname: string, overrides?: Record<string, string>): Crumb[] {
  const normalizedPath =
    pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

  if (normalizedPath === "/") return [{ name: "Mi perfil", href: "/" }];

  const matchedItem = allNavigationItems
    .filter((item) =>
      item.matchFullPath
        ? normalizedPath === item.href
        : normalizedPath === item.href || normalizedPath.startsWith(`${item.href}/`),
    )
    .sort((a, b) => b.href.length - a.href.length)[0];

  if (matchedItem) {
    const crumbs: Crumb[] = [{ name: matchedItem.name, href: matchedItem.href }];

    if (normalizedPath !== matchedItem.href) {
      const remainingPath = normalizedPath.slice(matchedItem.href.length);
      const subSegments = remainingPath.split("/").filter(Boolean);

      let accumulatedHref = matchedItem.href;

      for (const segment of subSegments) {
        accumulatedHref = `${accumulatedHref}/${segment}`;
        const name = overrides?.[accumulatedHref] ?? decodeURIComponent(segment);

        crumbs.push({ name, href: accumulatedHref });
      }
    }

    return crumbs;
  }

  const segments = normalizedPath.split("/").filter(Boolean);

  if (segments.length === 0) return [{ name: "Mi perfil", href: "/" }];

  let accumulatedHref = "";

  const fallbackCrumbs = segments.map((segment) => {
    accumulatedHref += `/${segment}`;
    const decoded = decodeURIComponent(segment);
    const formatted = decoded.charAt(0).toUpperCase() + decoded.slice(1);
    const name = overrides?.[accumulatedHref] ?? formatted;

    return { name, href: accumulatedHref };
  });

  return fallbackCrumbs;
}

export function AppBreadcrumbs() {
  const pathname = usePathname();
  const breadcrumbContext = useBreadcrumb();
  const overrides = breadcrumbContext?.overrides;

  const crumbs = getCrumbs(pathname, overrides);

  return (
    <Breadcrumb>
      <ScrollArea>
        <BreadcrumbList>
          {crumbs.map((crumb, index) => {
            const isLast = index === crumbs.length - 1;

            return (
              <Fragment key={crumb.href}>
                <BreadcrumbItem className="shrink-0">
                  {isLast ? (
                    <BreadcrumbPage>{crumb.name}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink render={<Link href={crumb.href} />}>
                      {crumb.name}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!isLast && <BreadcrumbSeparator />}
              </Fragment>
            );
          })}
        </BreadcrumbList>
      </ScrollArea>
    </Breadcrumb>
  );
}
