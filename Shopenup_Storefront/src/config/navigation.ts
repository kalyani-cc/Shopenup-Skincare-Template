export type NavItem = {
  label: string;
  href?: string;
  active?: boolean;
  children?: NavItem[];
  mega?: boolean;
};

export const mainNavigation: NavItem[] = [
  {
    label: "home",
    href: "/",
    // children: [
    //   { label: "Home One", href: "/" },
    //   // { label: "Home Two", href: "/index-two" },
    // ],
  },
  { label: "about", href: "/about-us" },
  {
    label: "shop",
    href: "/product",
    mega: true,
    // children: [
    //   {
    //     label: "Shop Layout",
    //     children: [
    //       // { label: "Shop 3 Column", href: "/product" },
    //       // { label: "Shop 4 Column", href: "/product-four-columns" },
    //       { label: "Shop Left Sidebar", href: "/product" },
    //       // { label: "Shop Right Sidebar", href: "/product-right-sidebar" },
    //     ],
    //   },
    //   {
    //     label: "Single Product",
    //     children: [
    //       { label: "Single Product Normal", href: "/product-details-normal" },
    //       // { label: "Single Product Variable", href: "/product-details" },
    //       // { label: "Single Product Group", href: "/product-details-group" },
    //       // { label: "Single Product Affiliate", href: "/product-details-affiliate" },
    //     ],
    //   },
    //   // {
    //   //   label: "Others Pages",
    //   //   children: [
    //   //     { label: "Shopping Cart", href: "/product-cart" },
    //   //     { label: "Checkout", href: "/product-checkout" },
    //   //     { label: "Wishlist", href: "/product-wishlist" },
    //   //     { label: "Compare", href: "/product-compare" },
    //   //   ],
    //   // },
    // ],
  },
  {
    label: "Blog",
    href: "/blog",
    // children: [
    //   {
    //     label: "Blog Layout",
    //     children: [
    //       // { label: "Blog Grid", href: "/blog" },
    //       { label: "Blog Left Sidebar", href: "/blog-left-sidebar" },
    //       // { label: "Blog Right Sidebar", href: "/blog-right-sidebar" },
    //     ],
    //   },
    //   { label: "Blog Details", href: "/blog-details" },
    // ],
  },
  // {
  //   label: "Pages",
  //   href: "/account-login",
  //   // children: [
  //   //   { label: "My Account", href: "/account-login" },
  //   //   { label: "Frequently Questions", href: "/faq" },
  //   //   { label: "Page Not Found", href: "/page-not-found" },
  //   // ],
  // },
  { label: "Contact", href: "/contact" },
];

export const footerLinks = [
  { label: "Blog", href: "/blog" },
  { label: "About us", href: "/about-us" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy", href: "/faq" },
  { label: "Login", href: "/account-login" },
  { label: "Shop", href: "/product" },
  { label: "Wishlist", href: "/product-wishlist" },
  { label: "My Account", href: "/my-account" },
  { label: "FAQs", href: "/faq" },
];
