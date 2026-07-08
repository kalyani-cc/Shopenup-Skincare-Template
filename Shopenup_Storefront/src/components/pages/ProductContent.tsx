import Image from "next/image";
import Link from "next/link";

export default function ProductContent() {
  return (
    <>
      <section className="page-header-area pt-10 pb-9" data-bg-color="#FFF3DA">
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
      <div className="shop-top-bar-area">
        <div className="container">
          <div className="shop-top-bar">
            <select className="select-shoing">
              <option data-display="Trending">Trending</option>
              <option value="1">Featured</option>
              <option value="2">Best Selling</option>
              <option value="3">Alphabetically, A-Z</option>
              <option value="4">Alphabetically, Z-A</option>
              <option value="5">Price, low to high</option>
              <option value="6">Price, high to low</option>
              <option value="7">Date, new to old</option>
              <option value="8">Date, old to new</option>
            </select>
            <div className="select-on-sale d-flex d-md-none">
              <span>On Sale :</span>
              <select className="select-on-sale-form">
                <option>Yes</option>
                <option value="1">No</option>
              </select>
            </div>
            <div className="select-price-range">
              <h4 className="title">Pricing</h4>
              <div className="select-price-range-slider">
                <div className="slider-range" id="slider-range"></div>
                <div className="slider-labels">
                  <span id="slider-range-value1"></span>
                  <span>-</span>
                  <span id="slider-range-value2"></span>
                </div>
              </div>
            </div>
            <div className="select-on-sale d-none d-md-flex">
              <span>On Sale :</span>
              <select className="select-on-sale-form">
                <option>Yes</option>
                <option value="1">No</option>
              </select>
            </div>
          </div>
        </div>
      </div>
      <section className="section-space pb-0">
        <div className="container">
          <div className="row g-3 g-sm-6">
            <div className="col-6 col-lg-4 col-lg-2 col-xl-2">
              <Link href="/" className="product-category-item">
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
                <h3 className="title">Hare care</h3>
                <span className="flag-new">new</span>
              </Link>
            </div>
            <div className="col-6 col-lg-4 col-lg-2 col-xl-2">
              <Link
                href="/"
                className="product-category-item"
                data-bg-color="#FFEDB4"
              >
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
                <h3 className="title">Skin care</h3>
              </Link>
            </div>
            <div className="col-6 col-lg-4 col-lg-2 col-xl-2 mt-lg-0 mt-sm-6 mt-4">
              <Link
                href="/"
                className="product-category-item"
                data-bg-color="#DFE4FF"
              >
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
                <h3 className="title">Lip stick</h3>
              </Link>
            </div>
            <div className="col-6 col-lg-4 col-lg-2 col-xl-2 mt-xl-0 mt-sm-6 mt-4">
              <Link
                href="/"
                className="product-category-item"
                data-bg-color="#FFEACC"
              >
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
                <h3 className="title">Face skin</h3>
                <span data-bg-color="#835BF4" className="flag-new">
                  sale
                </span>
              </Link>
            </div>
            <div className="col-6 col-lg-4 col-lg-2 col-xl-2 mt-xl-0 mt-sm-6 mt-4">
              <Link
                href="/"
                className="product-category-item"
                data-bg-color="#FFDAE0"
              >
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
                <h3 className="title">Blusher</h3>
              </Link>
            </div>
            <div className="col-6 col-lg-4 col-lg-2 col-xl-2 mt-xl-0 mt-sm-6 mt-4">
              <Link
                href="/"
                className="product-category-item"
                data-bg-color="#FFF3DA"
              >
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
                <h3 className="title">Natural</h3>
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="section-space">
        <div className="container">
          <div className="row mb-n4 mb-sm-n10 g-3 g-sm-6">
            <div className="col-6 col-lg-4 mb-4 mb-sm-8">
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
                    <Link href="/product-details">Readable content DX22</Link>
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-8">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-8">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-8">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-8">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-8">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-8">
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
                    <Link href="/product-details">Readable content DX22</Link>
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-8">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-8">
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
            <div className="col-12">
              <ul className="pagination justify-content-center me-auto ms-auto mt-5 mb-0 mb-sm-10">
                <li className="page-item">
                  <Link
                    href="/"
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
                  <Link href="/" className="page-link">
                    01
                  </Link>
                </li>
                <li className="page-item">
                  <Link href="/" className="page-link">
                    02
                  </Link>
                </li>
                <li className="page-item">
                  <Link href="/" className="page-link">
                    03
                  </Link>
                </li>
                <li className="page-item">
                  <Link href="/" className="page-link">
                    ....
                  </Link>
                </li>
                <li className="page-item">
                  <Link href="/" className="page-link next" aria-label="Next">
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
      </section>
      <section>
        <div className="container">
          <Link href="/" className="product-banner-item">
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
                            Voyage face cleaner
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
                            Sprite Yoga Straps1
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
