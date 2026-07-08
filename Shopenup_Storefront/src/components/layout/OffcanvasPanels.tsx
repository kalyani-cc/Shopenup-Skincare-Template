import Link from "next/link";
import Image from "next/image";
import { mainNavigation } from "@/config/navigation";
import CartOffcanvasBody from "./CartOffcanvasBody";
import OffcanvasPincodeNav from "./OffcanvasPincodeNav";

function MobileNavItems() {
  return (
    <ul>
      <OffcanvasPincodeNav />
      {mainNavigation.map((item) => (
        <li key={item.label} className="offcanvas-nav-parent">
          {item.href ? (
            <Link className="offcanvas-nav-item" href={item.href}>
              {item.label}
            </Link>
          ) : (
            <span className="offcanvas-nav-item">{item.label}</span>
          )}
          {item.children?.map((child) => (
            <ul key={child.label}>
              <li>
                <span className="offcanvas-nav-item">{child.label}</span>
                <ul>
                  {child.children?.map((grandchild) => (
                    <li key={grandchild.label}>
                      <Link
                        className="offcanvas-nav-item"
                        href={grandchild.href ?? "#"}
                      >
                        {grandchild.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            </ul>
          ))}
        </li>
      ))}
    </ul>
  );
}

export default function OffcanvasPanels() {
  return (
    <>
      <aside
        className="aside-search-box-wrapper offcanvas offcanvas-top"
        tabIndex={-1}
        id="AsideOffcanvasSearch"
        aria-labelledby="offcanvasTopLabel"
      >
        <div className="offcanvas-header">
          <h5 className="d-none" id="offcanvasTopLabel">
            Aside Search
          </h5>
          <button
            type="button"
            className="btn-close"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          >
            <i className="fa fa-close" />
          </button>
        </div>
        <div className="offcanvas-body">
          <div className="container pt--0 pb--0">
            <div className="search-box-form-wrap">
              <div className="search-note">
                <p>Start typing and press Enter to search</p>
              </div>
              <form action="/product" method="get">
                <div className="aside-search-form position-relative">
                  <label htmlFor="SearchInput" className="visually-hidden">
                    Search
                  </label>
                  <input
                    id="SearchInput"
                    type="search"
                    name="q"
                    className="form-control"
                    placeholder="Search entire store…"
                  />
                  <button className="search-button" type="submit">
                    <i className="fa fa-search" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </aside>

      <aside
        className="aside-cart-wrapper offcanvas offcanvas-end"
        tabIndex={-1}
        id="AsideOffcanvasCart"
        aria-labelledby="offcanvasRightLabel"
      >
        <div className="offcanvas-header">
          <h1 className="d-none" id="offcanvasRightLabel">
            Shopping Cart
          </h1>
          <button
            className="btn-aside-cart-close"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          >
            Shopping Cart <i className="fa fa-chevron-right" />
          </button>
        </div>
        <div className="offcanvas-body">
          <CartOffcanvasBody />
        </div>
      </aside>

      <aside
        className="off-canvas-wrapper offcanvas offcanvas-start"
        tabIndex={-1}
        id="AsideOffcanvasMenu"
        aria-labelledby="offcanvasExampleLabel"
      >
        <div className="offcanvas-header">
          <h1 className="d-none" id="offcanvasExampleLabel">
            Aside Menu
          </h1>
          <button
            className="btn-menu-close"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          >
            menu <i className="fa fa-chevron-left" />
          </button>
        </div>
        <div className="offcanvas-body">
          <div id="offcanvasNav" className="offcanvas-menu-nav">
            <MobileNavItems />
          </div>
        </div>
      </aside>

      <aside
        className="product-action-modal modal fade"
        id="action-WishlistModal"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body">
              <div className="product-action-view-content">
                <button type="button" className="btn-close" data-bs-dismiss="modal">
                  <i className="fa fa-times" />
                </button>
                <div className="modal-action-messages">
                  <i className="fa fa-check-square-o" /> Added to wishlist
                  successfully!
                </div>
                <div className="modal-action-product">
                  <div className="thumb">
                    <Image
                      src="/images/modal-product.webp"
                      alt="Product"
                      width={80}
                      height={80}
                    />
                  </div>
                  <h4 className="product-name">
                    <Link href="/product-details">Readable content DX22</Link>
                  </h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <aside
        className="product-action-modal modal fade"
        id="action-CartAddModal"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body">
              <div className="product-action-view-content">
                <button type="button" className="btn-close" data-bs-dismiss="modal">
                  <i className="fa fa-times" />
                </button>
                <div className="modal-action-messages">
                  <i className="fa fa-check-square-o" /> Added to cart
                  successfully!
                </div>
                <div className="modal-action-product">
                  <div className="thumb">
                    <Image
                      src="/images/modal-product.webp"
                      alt="Product"
                      width={80}
                      height={80}
                    />
                  </div>
                  <h4 className="product-name">
                    <Link href="/product-details">Readable content DX22</Link>
                  </h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div id="scroll-to-top" className="scroll-to-top">
        <span className="fa fa-angle-up" />
      </div>
    </>
  );
}
