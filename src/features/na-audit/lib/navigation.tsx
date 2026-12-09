import {
  Outlet,
  useLocation,
  useParams as useRouterParams,
  useRouter,
} from "@tanstack/react-router";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
export { Outlet, useLocation };

// Retain the imported pages' string URLs while using only TanStack navigation.
type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
  children?: ReactNode;
  replace?: boolean | undefined;
};
export function Link({ to, replace, onClick, ...props }: LinkProps) {
  const router = useRouter();
  function follow(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      (props.target && props.target !== "_self")
    )
      return;
    event.preventDefault();
    void router.navigate({ href: to, ...(replace !== undefined ? { replace } : {}) });
  }
  return <a {...props} href={to} onClick={follow} />;
}
export function NavLink({
  end,
  className,
  ...props
}: Omit<LinkProps, "className"> & {
  end?: boolean | undefined;
  className?: string | ((state: { isActive: boolean }) => string);
}) {
  const location = useLocation();
  const isActive = end
    ? location.pathname === props.to
    : location.pathname === props.to || location.pathname.startsWith(props.to + "/");
  return (
    <Link
      {...props}
      aria-current={isActive ? "page" : undefined}
      className={typeof className === "function" ? className({ isActive }) : className}
    />
  );
}
export function useParams() {
  return useRouterParams({ strict: false });
}
export function useSearchParams(): [
  URLSearchParams,
  (next: URLSearchParams, options?: { replace?: boolean }) => void,
] {
  const location = useLocation();
  const router = useRouter();
  return [
    new URLSearchParams(location.searchStr),
    (next, options) => {
      const query = next.toString();
      void router.navigate({
        href: location.pathname + (query ? "?" + query : ""),
        replace: options?.replace ?? false,
      });
    },
  ];
}
