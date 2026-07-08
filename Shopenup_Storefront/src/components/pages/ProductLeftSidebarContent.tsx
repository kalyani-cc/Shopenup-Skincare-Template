import Image from "next/image";
import Link from "next/link";

export default function ProductLeftSidebarContent() {
  return (
    <>
      <section className="page-header-area pt-10 pb-9" data-bg-color="#FFF3C8">
        <div className="container">
          <div className="row">
            <div className="col-md-5">
              <div className="page-header-st3-content text-center text-md-start">
                <ol className="breadcrumb justify-content-center justify-content-md-start">
                  <li className="breadcrumb-item">
                    <Link href="/" className="text-dark">
                      Home
                    </Link>
                  </li>
                  <li
                    className="breadcrumb-item active text-dark"
                    aria-current="page"
                  >
                    Products
                  </li>
                </ol>
                <h2 className="page-header-title">All Products</h2>
              </div>
            </div>
            <div className="col-md-7">
              <h5 className="showing-pagination-results mt-5 mt-md-9 text-center text-md-end">
                Showing 09 Results
              </h5>
            </div>
          </div>
        </div>
      </section>
      <section className="section-space">
        <div className="container">
          <div className="row justify-content-between flex-xl-row-reverse">
            <div className="col-xl-9">
              <div className="row g-3 g-sm-6">
                <div className="col-6 col-lg-4 col-xl-4 mb-4 mb-sm-8">
                  <div className="product-item product-st3-item">
                    <div className="product-thumb">
                      <Link href="/product-details" className="d-block">
                        <Image
                          src="/images/modal-product.webp"
                          alt="Image-HasTech"
                          width={200}
                          height={200}
                        />
                      </Link>
                      <span className="flag-new">new</span>
                      <div className="product-action">
                        <button
                          type="button"
                          className="product-action-btn action-btn-quick-view"
                          data-bs-toggle="modal"
                          data-bs-target="#action-QuickViewModal"
                        >
                          <i className="fa fa-expand"></i>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-cart"
                          data-bs-toggle="modal"
                          data-bs-target="#action-CartAddModal"
                        >
                          <span>Add to cart</span>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-wishlist"
                          data-bs-toggle="modal"
                          data-bs-target="#action-WishlistModal"
                        >
                          <i className="fa fa-heart-o"></i>
                        </button>
                      </div>
                    </div>
                    <div className="product-info">
                      <div className="product-rating">
                        <div className="rating">
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-half-o"></i>
                        </div>
                        <div className="reviews">150 reviews</div>
                      </div>
                      <h4 className="title">
                        <Link href="/product-details">
                          Readable content DX22
                        </Link>
                      </h4>
                      <div className="prices">
                        <span className="price">\$210.00</span>
                        <span className="price-old">300.00</span>
                      </div>
                    </div>
                    <div className="product-action-bottom">
                      <button
                        type="button"
                        className="product-action-btn action-btn-quick-view"
                        data-bs-toggle="modal"
                        data-bs-target="#action-QuickViewModal"
                      >
                        <i className="fa fa-expand"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-wishlist"
                        data-bs-toggle="modal"
                        data-bs-target="#action-WishlistModal"
                      >
                        <i className="fa fa-heart-o"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-cart"
                        data-bs-toggle="modal"
                        data-bs-target="#action-CartAddModal"
                      >
                        <span>Add to cart</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-lg-4 col-xl-4 mb-4 mb-sm-8">
                  <div className="product-item product-st3-item">
                    <div className="product-thumb">
                      <Link href="/product-details" className="d-block">
                        <Image
                          src="/images/modal-product.webp"
                          alt="Image-HasTech"
                          width={200}
                          height={200}
                        />
                      </Link>
                      <span className="flag-new">new</span>
                      <div className="product-action">
                        <button
                          type="button"
                          className="product-action-btn action-btn-quick-view"
                          data-bs-toggle="modal"
                          data-bs-target="#action-QuickViewModal"
                        >
                          <i className="fa fa-expand"></i>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-cart"
                          data-bs-toggle="modal"
                          data-bs-target="#action-CartAddModal"
                        >
                          <span>Add to cart</span>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-wishlist"
                          data-bs-toggle="modal"
                          data-bs-target="#action-WishlistModal"
                        >
                          <i className="fa fa-heart-o"></i>
                        </button>
                      </div>
                    </div>
                    <div className="product-info">
                      <div className="product-rating">
                        <div className="rating">
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-half-o"></i>
                        </div>
                        <div className="reviews">150 reviews</div>
                      </div>
                      <h4 className="title">
                        <Link href="/product-details">Modern Eye Brush</Link>
                      </h4>
                      <div className="prices">
                        <span className="price">\$210.00</span>
                        <span className="price-old">300.00</span>
                      </div>
                    </div>
                    <div className="product-action-bottom">
                      <button
                        type="button"
                        className="product-action-btn action-btn-quick-view"
                        data-bs-toggle="modal"
                        data-bs-target="#action-QuickViewModal"
                      >
                        <i className="fa fa-expand"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-wishlist"
                        data-bs-toggle="modal"
                        data-bs-target="#action-WishlistModal"
                      >
                        <i className="fa fa-heart-o"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-cart"
                        data-bs-toggle="modal"
                        data-bs-target="#action-CartAddModal"
                      >
                        <span>Add to cart</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-lg-4 col-xl-4 mb-4 mb-sm-8">
                  <div className="product-item product-st3-item">
                    <div className="product-thumb">
                      <Link href="/product-details" className="d-block">
                        <Image
                          src="/images/modal-product.webp"
                          alt="Image-HasTech"
                          width={200}
                          height={200}
                        />
                      </Link>
                      <span className="flag-new">new</span>
                      <div className="product-action">
                        <button
                          type="button"
                          className="product-action-btn action-btn-quick-view"
                          data-bs-toggle="modal"
                          data-bs-target="#action-QuickViewModal"
                        >
                          <i className="fa fa-expand"></i>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-cart"
                          data-bs-toggle="modal"
                          data-bs-target="#action-CartAddModal"
                        >
                          <span>Add to cart</span>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-wishlist"
                          data-bs-toggle="modal"
                          data-bs-target="#action-WishlistModal"
                        >
                          <i className="fa fa-heart-o"></i>
                        </button>
                      </div>
                    </div>
                    <div className="product-info">
                      <div className="product-rating">
                        <div className="rating">
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-half-o"></i>
                        </div>
                        <div className="reviews">150 reviews</div>
                      </div>
                      <h4 className="title">
                        <Link href="/product-details">Impulse Duffle</Link>
                      </h4>
                      <div className="prices">
                        <span className="price">\$210.00</span>
                        <span className="price-old">300.00</span>
                      </div>
                    </div>
                    <div className="product-action-bottom">
                      <button
                        type="button"
                        className="product-action-btn action-btn-quick-view"
                        data-bs-toggle="modal"
                        data-bs-target="#action-QuickViewModal"
                      >
                        <i className="fa fa-expand"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-wishlist"
                        data-bs-toggle="modal"
                        data-bs-target="#action-WishlistModal"
                      >
                        <i className="fa fa-heart-o"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-cart"
                        data-bs-toggle="modal"
                        data-bs-target="#action-CartAddModal"
                      >
                        <span>Add to cart</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-lg-4 col-xl-4 mb-4 mb-sm-8">
                  <div className="product-item product-st3-item">
                    <div className="product-thumb">
                      <Link href="/product-details" className="d-block">
                        <Image
                          src="/images/modal-product.webp"
                          alt="Image-HasTech"
                          width={200}
                          height={200}
                        />
                      </Link>
                      <span className="flag-new">new</span>
                      <div className="product-action">
                        <button
                          type="button"
                          className="product-action-btn action-btn-quick-view"
                          data-bs-toggle="modal"
                          data-bs-target="#action-QuickViewModal"
                        >
                          <i className="fa fa-expand"></i>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-cart"
                          data-bs-toggle="modal"
                          data-bs-target="#action-CartAddModal"
                        >
                          <span>Add to cart</span>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-wishlist"
                          data-bs-toggle="modal"
                          data-bs-target="#action-WishlistModal"
                        >
                          <i className="fa fa-heart-o"></i>
                        </button>
                      </div>
                    </div>
                    <div className="product-info">
                      <div className="product-rating">
                        <div className="rating">
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-half-o"></i>
                        </div>
                        <div className="reviews">150 reviews</div>
                      </div>
                      <h4 className="title">
                        <Link href="/product-details">Sprite Yoga Straps1</Link>
                      </h4>
                      <div className="prices">
                        <span className="price">\$210.00</span>
                        <span className="price-old">300.00</span>
                      </div>
                    </div>
                    <div className="product-action-bottom">
                      <button
                        type="button"
                        className="product-action-btn action-btn-quick-view"
                        data-bs-toggle="modal"
                        data-bs-target="#action-QuickViewModal"
                      >
                        <i className="fa fa-expand"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-wishlist"
                        data-bs-toggle="modal"
                        data-bs-target="#action-WishlistModal"
                      >
                        <i className="fa fa-heart-o"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-cart"
                        data-bs-toggle="modal"
                        data-bs-target="#action-CartAddModal"
                      >
                        <span>Add to cart</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-lg-4 col-xl-4 mb-4 mb-sm-8">
                  <div className="product-item product-st3-item">
                    <div className="product-thumb">
                      <Link href="/product-details" className="d-block">
                        <Image
                          src="/images/modal-product.webp"
                          alt="Image-HasTech"
                          width={200}
                          height={200}
                        />
                      </Link>
                      <span className="flag-new">new</span>
                      <div className="product-action">
                        <button
                          type="button"
                          className="product-action-btn action-btn-quick-view"
                          data-bs-toggle="modal"
                          data-bs-target="#action-QuickViewModal"
                        >
                          <i className="fa fa-expand"></i>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-cart"
                          data-bs-toggle="modal"
                          data-bs-target="#action-CartAddModal"
                        >
                          <span>Add to cart</span>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-wishlist"
                          data-bs-toggle="modal"
                          data-bs-target="#action-WishlistModal"
                        >
                          <i className="fa fa-heart-o"></i>
                        </button>
                      </div>
                    </div>
                    <div className="product-info">
                      <div className="product-rating">
                        <div className="rating">
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-half-o"></i>
                        </div>
                        <div className="reviews">150 reviews</div>
                      </div>
                      <h4 className="title">
                        <Link href="/product-details">Fusion facial cream</Link>
                      </h4>
                      <div className="prices">
                        <span className="price">\$210.00</span>
                        <span className="price-old">300.00</span>
                      </div>
                    </div>
                    <div className="product-action-bottom">
                      <button
                        type="button"
                        className="product-action-btn action-btn-quick-view"
                        data-bs-toggle="modal"
                        data-bs-target="#action-QuickViewModal"
                      >
                        <i className="fa fa-expand"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-wishlist"
                        data-bs-toggle="modal"
                        data-bs-target="#action-WishlistModal"
                      >
                        <i className="fa fa-heart-o"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-cart"
                        data-bs-toggle="modal"
                        data-bs-target="#action-CartAddModal"
                      >
                        <span>Add to cart</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-lg-4 col-xl-4 mb-4 mb-sm-8">
                  <div className="product-item product-st3-item">
                    <div className="product-thumb">
                      <Link href="/product-details" className="d-block">
                        <Image
                          src="/images/modal-product.webp"
                          alt="Image-HasTech"
                          width={200}
                          height={200}
                        />
                      </Link>
                      <span className="flag-new">new</span>
                      <div className="product-action">
                        <button
                          type="button"
                          className="product-action-btn action-btn-quick-view"
                          data-bs-toggle="modal"
                          data-bs-target="#action-QuickViewModal"
                        >
                          <i className="fa fa-expand"></i>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-cart"
                          data-bs-toggle="modal"
                          data-bs-target="#action-CartAddModal"
                        >
                          <span>Add to cart</span>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-wishlist"
                          data-bs-toggle="modal"
                          data-bs-target="#action-WishlistModal"
                        >
                          <i className="fa fa-heart-o"></i>
                        </button>
                      </div>
                    </div>
                    <div className="product-info">
                      <div className="product-rating">
                        <div className="rating">
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-half-o"></i>
                        </div>
                        <div className="reviews">150 reviews</div>
                      </div>
                      <h4 className="title">
                        <Link href="/product-details">Voyage face cleaner</Link>
                      </h4>
                      <div className="prices">
                        <span className="price">\$210.00</span>
                        <span className="price-old">300.00</span>
                      </div>
                    </div>
                    <div className="product-action-bottom">
                      <button
                        type="button"
                        className="product-action-btn action-btn-quick-view"
                        data-bs-toggle="modal"
                        data-bs-target="#action-QuickViewModal"
                      >
                        <i className="fa fa-expand"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-wishlist"
                        data-bs-toggle="modal"
                        data-bs-target="#action-WishlistModal"
                      >
                        <i className="fa fa-heart-o"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-cart"
                        data-bs-toggle="modal"
                        data-bs-target="#action-CartAddModal"
                      >
                        <span>Add to cart</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-lg-4 col-xl-4 mb-4 mb-sm-8">
                  <div className="product-item product-st3-item">
                    <div className="product-thumb">
                      <Link href="/product-details" className="d-block">
                        <Image
                          src="/images/modal-product.webp"
                          alt="Image-HasTech"
                          width={200}
                          height={200}
                        />
                      </Link>
                      <span className="flag-new">new</span>
                      <div className="product-action">
                        <button
                          type="button"
                          className="product-action-btn action-btn-quick-view"
                          data-bs-toggle="modal"
                          data-bs-target="#action-QuickViewModal"
                        >
                          <i className="fa fa-expand"></i>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-cart"
                          data-bs-toggle="modal"
                          data-bs-target="#action-CartAddModal"
                        >
                          <span>Add to cart</span>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-wishlist"
                          data-bs-toggle="modal"
                          data-bs-target="#action-WishlistModal"
                        >
                          <i className="fa fa-heart-o"></i>
                        </button>
                      </div>
                    </div>
                    <div className="product-info">
                      <div className="product-rating">
                        <div className="rating">
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-half-o"></i>
                        </div>
                        <div className="reviews">150 reviews</div>
                      </div>
                      <h4 className="title">
                        <Link href="/product-details">Impulse Duffle</Link>
                      </h4>
                      <div className="prices">
                        <span className="price">\$210.00</span>
                        <span className="price-old">300.00</span>
                      </div>
                    </div>
                    <div className="product-action-bottom">
                      <button
                        type="button"
                        className="product-action-btn action-btn-quick-view"
                        data-bs-toggle="modal"
                        data-bs-target="#action-QuickViewModal"
                      >
                        <i className="fa fa-expand"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-wishlist"
                        data-bs-toggle="modal"
                        data-bs-target="#action-WishlistModal"
                      >
                        <i className="fa fa-heart-o"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-cart"
                        data-bs-toggle="modal"
                        data-bs-target="#action-CartAddModal"
                      >
                        <span>Add to cart</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-lg-4 col-xl-4 mb-4 mb-sm-8">
                  <div className="product-item product-st3-item">
                    <div className="product-thumb">
                      <Link href="/product-details" className="d-block">
                        <Image
                          src="/images/modal-product.webp"
                          alt="Image-HasTech"
                          width={200}
                          height={200}
                        />
                      </Link>
                      <span className="flag-new">new</span>
                      <div className="product-action">
                        <button
                          type="button"
                          className="product-action-btn action-btn-quick-view"
                          data-bs-toggle="modal"
                          data-bs-target="#action-QuickViewModal"
                        >
                          <i className="fa fa-expand"></i>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-cart"
                          data-bs-toggle="modal"
                          data-bs-target="#action-CartAddModal"
                        >
                          <span>Add to cart</span>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-wishlist"
                          data-bs-toggle="modal"
                          data-bs-target="#action-WishlistModal"
                        >
                          <i className="fa fa-heart-o"></i>
                        </button>
                      </div>
                    </div>
                    <div className="product-info">
                      <div className="product-rating">
                        <div className="rating">
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-half-o"></i>
                        </div>
                        <div className="reviews">150 reviews</div>
                      </div>
                      <h4 className="title">
                        <Link href="/product-details">
                          Readable content DX22
                        </Link>
                      </h4>
                      <div className="prices">
                        <span className="price">\$210.00</span>
                        <span className="price-old">300.00</span>
                      </div>
                    </div>
                    <div className="product-action-bottom">
                      <button
                        type="button"
                        className="product-action-btn action-btn-quick-view"
                        data-bs-toggle="modal"
                        data-bs-target="#action-QuickViewModal"
                      >
                        <i className="fa fa-expand"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-wishlist"
                        data-bs-toggle="modal"
                        data-bs-target="#action-WishlistModal"
                      >
                        <i className="fa fa-heart-o"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-cart"
                        data-bs-toggle="modal"
                        data-bs-target="#action-CartAddModal"
                      >
                        <span>Add to cart</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-lg-4 col-xl-4 mb-4 mb-sm-8">
                  <div className="product-item product-st3-item">
                    <div className="product-thumb">
                      <Link href="/product-details" className="d-block">
                        <Image
                          src="/images/modal-product.webp"
                          alt="Image-HasTech"
                          width={200}
                          height={200}
                        />
                      </Link>
                      <span className="flag-new">new</span>
                      <div className="product-action">
                        <button
                          type="button"
                          className="product-action-btn action-btn-quick-view"
                          data-bs-toggle="modal"
                          data-bs-target="#action-QuickViewModal"
                        >
                          <i className="fa fa-expand"></i>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-cart"
                          data-bs-toggle="modal"
                          data-bs-target="#action-CartAddModal"
                        >
                          <span>Add to cart</span>
                        </button>
                        <button
                          type="button"
                          className="product-action-btn action-btn-wishlist"
                          data-bs-toggle="modal"
                          data-bs-target="#action-WishlistModal"
                        >
                          <i className="fa fa-heart-o"></i>
                        </button>
                      </div>
                    </div>
                    <div className="product-info">
                      <div className="product-rating">
                        <div className="rating">
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-o"></i>
                          <i className="fa fa-star-half-o"></i>
                        </div>
                        <div className="reviews">150 reviews</div>
                      </div>
                      <h4 className="title">
                        <Link href="/product-details">Sprite Yoga Straps1</Link>
                      </h4>
                      <div className="prices">
                        <span className="price">\$210.00</span>
                        <span className="price-old">300.00</span>
                      </div>
                    </div>
                    <div className="product-action-bottom">
                      <button
                        type="button"
                        className="product-action-btn action-btn-quick-view"
                        data-bs-toggle="modal"
                        data-bs-target="#action-QuickViewModal"
                      >
                        <i className="fa fa-expand"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-wishlist"
                        data-bs-toggle="modal"
                        data-bs-target="#action-WishlistModal"
                      >
                        <i className="fa fa-heart-o"></i>
                      </button>
                      <button
                        type="button"
                        className="product-action-btn action-btn-cart"
                        data-bs-toggle="modal"
                        data-bs-target="#action-CartAddModal"
                      >
                        <span>Add to cart</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-12">
                  <ul className="pagination justify-content-center me-auto ms-auto mt-5 mb-10">
                    <li className="page-item">
                      <Link
                        href="/product"
                        className="page-link previous"
                        aria-label="Previous"
                      >
                        <span
                          className="fa fa-chevron-left"
                          aria-hidden="true"
                        ></span>
                      </Link>
                    </li>
                    <li className="page-item">
                      <Link href="/product" className="page-link">
                        01
                      </Link>
                    </li>
                    <li className="page-item">
                      <Link href="/product" className="page-link">
                        02
                      </Link>
                    </li>
                    <li className="page-item">
                      <Link href="/product" className="page-link">
                        03
                      </Link>
                    </li>
                    <li className="page-item">
                      <Link href="/product" className="page-link">
                        ....
                      </Link>
                    </li>
                    <li className="page-item">
                      <Link
                        href="/product"
                        className="page-link next"
                        aria-label="Next"
                      >
                        <span
                          className="fa fa-chevron-right"
                          aria-hidden="true"
                        ></span>
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="col-xl-3">
              <div className="product-sidebar-widget">
                <div className="product-widget-search">
                  <form action=".">
                    <input type="search" placeholder="Search Here" />
                    <button type="submit">
                      <i className="fa fa-search"></i>
                    </button>
                  </form>
                </div>
                <div className="product-widget">
                  <h4 className="product-widget-title">Price Filter</h4>
                  <div className="product-widget-range-slider">
                    <div className="slider-range" id="slider-range"></div>
                    <div className="slider-labels">
                      <span id="slider-range-value1"></span>
                      <span>—</span>
                      <span id="slider-range-value2"></span>
                    </div>
                  </div>
                </div>
                <div className="product-widget">
                  <h4 className="product-widget-title">Categoris</h4>
                  <ul className="product-widget-category">
                    <li>
                      <Link href="/product">
                        Accesasories <span>(5)</span>
                      </Link>
                    </li>
                    <li>
                      <Link href="/product">
                        Computer <span>(4)</span>
                      </Link>
                    </li>
                    <li>
                      <Link href="/product">
                        Covid-19 <span>(2)</span>
                      </Link>
                    </li>
                    <li>
                      <Link href="/product">
                        Electronics <span>(6)</span>
                      </Link>
                    </li>
                    <li>
                      <Link href="/product">
                        Frame Sunglasses <span>(12)</span>
                      </Link>
                    </li>
                    <li>
                      <Link href="/product">
                        Furniture <span>(7)</span>
                      </Link>
                    </li>
                    <li>
                      <Link href="/product">
                        Genuine Leather <span>(9)</span>
                      </Link>
                    </li>
                  </ul>
                </div>
                <div className="product-widget mb-0">
                  <h4 className="product-widget-title">Popular Tags</h4>
                  <ul className="product-widget-tags">
                    <li>
                      <Link href="/blog">Beauty</Link>
                    </li>
                    <li>
                      <Link href="/blog">MakeupArtist</Link>
                    </li>
                    <li>
                      <Link href="/blog">Makeup</Link>
                    </li>
                    <li>
                      <Link href="/blog">Hair</Link>
                    </li>
                    <li>
                      <Link href="/blog">Nails</Link>
                    </li>
                    <li>
                      <Link href="/blog">Hairstyle</Link>
                    </li>
                    <li>
                      <Link href="/blog">Skincare</Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section>
        <div className="container">
          <Link href="/product" className="product-banner-item">
            <Image
              src="/images/modal-product.webp"
              alt="Image-HasTech"
              width={200}
              height={200}
            />
          </Link>
        </div>
      </section>
      <section className="section-space">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="section-title">
                <h2 className="title">Related Products</h2>
                <p className="m-0">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit ut
                  aliquam, purus sit amet luctus venenatis
                </p>
              </div>
            </div>
          </div>
          <div className="row mb-n10">
            <div className="col-12">
              <div className="swiper related-product-slide-container">
                <div className="swiper-wrapper">
                  <div className="swiper-slide mb-8">
                    <div className="product-item">
                      <div className="product-thumb">
                        <Link href="/product-details" className="d-block">
                          <Image
                            src="/images/modal-product.webp"
                            alt="Image-HasTech"
                            width={200}
                            height={200}
                          />
                        </Link>
                        <span className="flag-new">new</span>
                        <div className="product-action">
                          <button
                            type="button"
                            className="product-action-btn action-btn-quick-view"
                            data-bs-toggle="modal"
                            data-bs-target="#action-QuickViewModal"
                          >
                            <i className="fa fa-expand"></i>
                          </button>
                          <button
                            type="button"
                            className="product-action-btn action-btn-cart"
                            data-bs-toggle="modal"
                            data-bs-target="#action-CartAddModal"
                          >
                            <span>Add to cart</span>
                          </button>
                          <button
                            type="button"
                            className="product-action-btn action-btn-wishlist"
                            data-bs-toggle="modal"
                            data-bs-target="#action-WishlistModal"
                          >
                            <i className="fa fa-heart-o"></i>
                          </button>
                        </div>
                      </div>
                      <div className="product-info">
                        <div className="product-rating">
                          <div className="rating">
                            <i className="fa fa-star-o"></i>
                            <i className="fa fa-star-o"></i>
                            <i className="fa fa-star-o"></i>
                            <i className="fa fa-star-o"></i>
                            <i className="fa fa-star-half-o"></i>
                          </div>
                          <div className="reviews">150 reviews</div>
                        </div>
                        <h4 className="title">
                          <Link href="/product-details">
                            Readable content DX22
                          </Link>
                        </h4>
                        <div className="prices">
                          <span className="price">\$210.00</span>
                          <span className="price-old">300.00</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="swiper-slide mb-8">
                    <div className="product-item">
                      <div className="product-thumb">
                        <Link href="/product-details" className="d-block">
                          <Image
                            src="/images/modal-product.webp"
                            alt="Image-HasTech"
                            width={200}
                            height={200}
                          />
                        </Link>
                        <span className="flag-new">new</span>
                        <div className="product-action">
                          <button
                            type="button"
                            className="product-action-btn action-btn-quick-view"
                            data-bs-toggle="modal"
                            data-bs-target="#action-QuickViewModal"
                          >
                            <i className="fa fa-expand"></i>
                          </button>
                          <button
                            type="button"
                            className="product-action-btn action-btn-cart"
                            data-bs-toggle="modal"
                            data-bs-target="#action-CartAddModal"
                          >
                            <span>Add to cart</span>
                          </button>
                          <button
                            type="button"
                            className="product-action-btn action-btn-wishlist"
                            data-bs-toggle="modal"
                            data-bs-target="#action-WishlistModal"
                          >
                            <i className="fa fa-heart-o"></i>
                          </button>
                        </div>
                      </div>
                      <div className="product-info">
                        <div className="product-rating">
                          <div className="rating">
                            <i className="fa fa-star-o"></i>
                            <i className="fa fa-star-o"></i>
                            <i className="fa fa-star-o"></i>
                            <i className="fa fa-star-o"></i>
                            <i className="fa fa-star-half-o"></i>
                          </div>
                          <div className="reviews">150 reviews</div>
                        </div>
                        <h4 className="title">
                          <Link href="/product-details">
                            Readable content DX22
                          </Link>
                        </h4>
                        <div className="prices">
                          <span className="price">\$210.00</span>
                          <span className="price-old">300.00</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="swiper-slide mb-8">
                    <div className="product-item">
                      <div className="product-thumb">
                        <Link href="/product-details" className="d-block">
                          <Image
                            src="/images/modal-product.webp"
                            alt="Image-HasTech"
                            width={200}
                            height={200}
                          />
                        </Link>
                        <span className="flag-new">new</span>
                        <div className="product-action">
                          <button
                            type="button"
                            className="product-action-btn action-btn-quick-view"
                            data-bs-toggle="modal"
                            data-bs-target="#action-QuickViewModal"
                          >
                            <i className="fa fa-expand"></i>
                          </button>
                          <button
                            type="button"
                            className="product-action-btn action-btn-cart"
                            data-bs-toggle="modal"
                            data-bs-target="#action-CartAddModal"
                          >
                            <span>Add to cart</span>
                          </button>
                          <button
                            type="button"
                            className="product-action-btn action-btn-wishlist"
                            data-bs-toggle="modal"
                            data-bs-target="#action-WishlistModal"
                          >
                            <i className="fa fa-heart-o"></i>
                          </button>
                        </div>
                      </div>
                      <div className="product-info">
                        <div className="product-rating">
                          <div className="rating">
                            <i className="fa fa-star-o"></i>
                            <i className="fa fa-star-o"></i>
                            <i className="fa fa-star-o"></i>
                            <i className="fa fa-star-o"></i>
                            <i className="fa fa-star-half-o"></i>
                          </div>
                          <div className="reviews">150 reviews</div>
                        </div>
                        <h4 className="title">
                          <Link href="/product-details">
                            Readable content DX22
                          </Link>
                        </h4>
                        <div className="prices">
                          <span className="price">\$210.00</span>
                          <span className="price-old">300.00</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
