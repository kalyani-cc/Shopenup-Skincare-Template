import Image from "next/image";
import Link from "next/link";
import NewsletterSection from "@/components/forms/NewsletterSection";

export default function IndexTwoContent() {
  return (
    <>
      <section className="hero-two-slider-area position-relative">
        <div className="swiper hero-two-slider-container">
          <div className="swiper-wrapper">
            <div className="swiper-slide hero-two-slide-item">
              <div className="container">
                <div className="row align-items-center position-relative">
                  <div className="col-12 col-md-6">
                    <div className="hero-two-slide-content">
                      <div className="hero-two-slide-text-img">
                        <Image
                          src="/images/modal-product.webp"
                          alt="Image"
                          width={200}
                          height={200}
                        />
                      </div>
                      <h2 className="hero-two-slide-title">ANTI AGEING</h2>
                      <p className="hero-two-slide-desc">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit
                        ut aliquam, purus sit amet luctus venenatis.
                      </p>
                      <div className="hero-two-slide-meta">
                        <Link
                          href="/product"
                          className="btn btn-border-primary"
                        >
                          BUY NOW
                        </Link>
                        <a
                          href="https://player.vimeo.com/video/172601404"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ht-popup-video"
                          data-type="iframe"
                        >
                          <i className="fa fa-play icon"></i>
                          <span>Play Now</span>
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="hero-two-slide-thumb">
                      <Image
                        src="/images/modal-product.webp"
                        alt="Image"
                        width={200}
                        height={200}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="swiper-slide hero-two-slide-item">
              <div className="container">
                <div className="row align-items-center position-relative">
                  <div className="col-12 col-md-6">
                    <div className="hero-two-slide-content">
                      <div className="hero-two-slide-text-img">
                        <Image
                          src="/images/modal-product.webp"
                          alt="Image"
                          width={200}
                          height={200}
                        />
                      </div>
                      <h2 className="hero-two-slide-title">CLEAN FRESH</h2>
                      <p className="hero-two-slide-desc">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit
                        ut aliquam, purus sit amet luctus venenatis.
                      </p>
                      <div className="hero-two-slide-meta">
                        <Link
                          href="/product"
                          className="btn btn-border-primary"
                        >
                          BUY NOW
                        </Link>
                        <a
                          href="https://player.vimeo.com/video/172601404"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ht-popup-video"
                          data-type="iframe"
                        >
                          <i className="fa fa-play icon"></i>
                          <span>Play Now</span>
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="hero-two-slide-thumb">
                      <Image
                        src="/images/modal-product.webp"
                        alt="Image"
                        width={200}
                        height={200}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="hero-two-slider-pagination"></div>
        </div>
      </section>
      <section className="section-space">
        <div className="container">
          <div className="row">
            <div className="col-sm-6 col-lg-4">
              <Link href="/product" className="product-banner-item">
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
              </Link>
            </div>
            <div className="col-sm-6 col-lg-4 mt-sm-0 mt-6">
              <Link href="/product" className="product-banner-item">
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
              </Link>
            </div>
            <div className="col-sm-6 col-lg-4 mt-lg-0 mt-6">
              <Link href="/product" className="product-banner-item">
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="section-space pt-0">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="section-title">
                <h2 className="title">Best Product</h2>
                <p className="m-0">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit ut
                  aliquam, purus sit amet luctus venenatis
                </p>
              </div>
            </div>
          </div>
          <div className="row mb-n4 mb-sm-n10 g-3 g-sm-6">
            <div className="col-6 col-lg-4 mb-4 mb-sm-9">
              <div className="product-item product-st2-item">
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
                  <div className="product-action">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-9">
              <div className="product-item product-st2-item">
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
                  <div className="product-action">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-9">
              <div className="product-item product-st2-item">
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
                  <div className="product-action">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-9">
              <div className="product-item product-st2-item">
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
                  <div className="product-action">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-9">
              <div className="product-item product-st2-item">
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
                  <div className="product-action">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-9">
              <div className="product-item product-st2-item">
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
                  <div className="product-action">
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
      </section>
      <section className="section-space pt-0">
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
      <section className="section-space pt-0">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="section-title">
                <h2 className="title">Top Sale Products</h2>
                <p className="m-0">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit ut
                  aliquam, purus sit amet luctus venenatis
                </p>
              </div>
            </div>
          </div>
          <div className="row mb-n4 mb-sm-n10 g-3 g-sm-6">
            <div className="col-6 col-lg-4 mb-4 mb-sm-10">
              <div className="product-item product-st2-item">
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
                  <div className="product-action">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-10">
              <div className="product-item product-st2-item">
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
                  <div className="product-action">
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
            <div className="col-6 col-lg-4 mb-4 mb-sm-10">
              <div className="product-item product-st2-item">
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
                  <div className="product-action">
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
      </section>
      <div className="section-space pt-0">
        <div className="container">
          <div className="swiper brand-logo-slider-container">
            <div className="swiper-wrapper align-items-center">
              <div className="swiper-slide brand-logo-item">
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
              </div>
              <div className="swiper-slide brand-logo-item">
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
              </div>
              <div className="swiper-slide brand-logo-item">
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
              </div>
              <div className="swiper-slide brand-logo-item">
                <Image
                  src="/images/modal-product.webp"
                  alt="Image-HasTech"
                  width={200}
                  height={200}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <section className="section-space pt-0">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="section-title text-center">
                <h2 className="title">Blog posts</h2>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit ut
                  aliquam, purus sit amet luctus venenatis
                </p>
              </div>
            </div>
          </div>
          <div className="row mb-n9">
            <div className="col-sm-6 col-lg-4 mb-8">
              <div className="post-item">
                <Link href="/blog-details" className="thumb">
                  <Image
                    src="/images/modal-product.webp"
                    alt="Image-HasTech"
                    width={200}
                    height={200}
                  />
                </Link>
                <div className="content">
                  <Link href="/blog" className="post-category">
                    beauty
                  </Link>
                  <h4 className="title">
                    <Link href="/blog-details">
                      Lorem ipsum dolor sit amet consectetur adipiscing.
                    </Link>
                  </h4>
                  <ul className="meta">
                    <li className="author-info">
                      <span>By:</span>
                      <Link href="/blog">Tomas De Momen</Link>
                    </li>
                    <li className="post-date">February 13, 2021</li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-lg-4 mb-8">
              <div className="post-item">
                <Link href="/blog-details" className="thumb">
                  <Image
                    src="/images/modal-product.webp"
                    alt="Image-HasTech"
                    width={200}
                    height={200}
                  />
                </Link>
                <div className="content">
                  <Link
                    href="/blog"
                    className="post-category post-category-two"
                    data-bg-color="#A49CFF"
                  >
                    beauty
                  </Link>
                  <h4 className="title">
                    <Link href="/blog-details">
                      Facial Scrub is natural treatment for face.
                    </Link>
                  </h4>
                  <ul className="meta">
                    <li className="author-info">
                      <span>By:</span>
                      <Link href="/blog">Tomas De Momen</Link>
                    </li>
                    <li className="post-date">February 13, 2021</li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-lg-4 mb-8">
              <div className="post-item">
                <Link href="/blog-details" className="thumb">
                  <Image
                    src="/images/modal-product.webp"
                    alt="Image-HasTech"
                    width={200}
                    height={200}
                  />
                </Link>
                <div className="content">
                  <Link
                    href="/blog"
                    className="post-category post-category-three"
                    data-bg-color="#9CDBFF"
                  >
                    beauty
                  </Link>
                  <h4 className="title">
                    <Link href="/blog-details">
                      Benefit of Hot Ston Spa for your health & life.
                    </Link>
                  </h4>
                  <ul className="meta">
                    <li className="author-info">
                      <span>By:</span>
                      <Link href="/blog">Tomas De Momen</Link>
                    </li>
                    <li className="post-date">February 13, 2021</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <NewsletterSection
        backgroundImage="/images/photos/bg1.webp"
        inputId="index-two-newsletter-email"
      />
    </>
  );
}
