import Image from "next/image";
import Link from "next/link";
import NewsletterSection from "@/components/forms/NewsletterSection";

export default function BlogDetailsContent() {
  return (
    <>
      <section className="section-space pb-0">
        <div className="container">
          <div className="blog-detail">
            <h3 className="blog-detail-title">
              Lorem ipsum dolor sit amet, ctetur adipiscing elit
            </h3>
            <div className="blog-detail-category">
              <Link href="/blog" className="category">
                beauty
              </Link>
              <Link href="/blog" className="category" data-bg-color="#957AFF">
                Fashion
              </Link>
            </div>
            <Image
              src="/images/modal-product.webp"
              alt="Image"
              width={200}
              height={200}
            />
            <div className="row justify-content-center">
              <div className="col-lg-10">
                <div className="row">
                  <div className="col-md-7">
                    <ul className="blog-detail-meta">
                      <li className="meta-admin">
                        <Image
                          src="/images/modal-product.webp"
                          alt="Image"
                          width={200}
                          height={200}
                        />{" "}
                        Tomas Alva Addison
                      </li>
                      <li>February 13, 2022</li>
                    </ul>
                  </div>
                  <div className="col-md-5">
                    <div className="blog-detail-social">
                      <span>Share:</span>
                      <a
                        href="https://www.pinterest.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <i className="fa fa-pinterest-p"></i>
                      </a>
                      <a
                        href="https://twitter.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <i className="fa fa-twitter"></i>
                      </a>
                      <a
                        href="https://www.facebook.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <i className="fa fa-facebook"></i>
                      </a>
                    </div>
                  </div>
                </div>
                <p className="desc mt-4 mt-lg-7">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed
                  vitae mauris, feugiat malesuada adipiscing est. Turpis at cras
                  scelerisque cursus et enim. Tellus integer purus scelerisque
                  convallis gravida volutpat elit. In purus amet, suspendisse et
                  lorem. At in id et facilisi molestie interdum blandit
                  elementum. Arcu lectus in ultrices mauris amet, volutpat arcu.
                  Habitant ac vitae, quam egestas in sed. Dignissim odio nunc
                  fermentum donec risus. Volutpat elementum aliquet nec ligula.
                  Rhoncus sem condimentum egestas scelerisque. Ac commodo neque
                  auctor porttitor enim, tristique mollis laoreet. Interdum
                  tellus tortor senectus erat enim in. Penatibus odio sed in dui
                  a id urna. Tellus odio adipiscing erat viverra tempor.
                </p>
                <p className="desc mb-6 mb-lg-10">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Gravida quis turpis feugiat sapien venenatis. Iaculis nunc
                  nisl risus mattis elit id lobortis. Proin erat fermentum
                  tempor elementum bibendum. Proin sed in nunc purus. Non duis
                  eu pretium dictumst sed habitant sit vitae eget. Nisi sit
                  lacus, fusce diam. Massa odio sit velit sed purus quis dolor.
                </p>
              </div>
            </div>
            <Image
              src="/images/modal-product.webp"
              alt="Image"
              width={200}
              height={200}
            />
            <div className="row justify-content-center">
              <div className="col-lg-10">
                <p className="desc mt-6 mt-lg-10">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Gravida quis turpis feugiat sapien venenatis. Iaculis nunc
                  nisl risus mattis elit id lobortis. Proin erat fermentum
                  tempor elementum bibendum. Proin sed in nunc purus. Non duis
                  eu pretium dictumst sed habitant sit vitae eget. Nisi sit
                  lacus, fusce diam. Massa odio sit velit sed purus quis dolor.
                </p>
                <ul className="blog-detail-list">
                  <li>
                    • Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  </li>
                  <li>• Massa odio sit velit sed purus quis dolor.</li>
                  <li>
                    • Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  </li>
                  <li>
                    • Proin sed in nunc purus. Non duis eu pretium dictumst
                  </li>
                </ul>
              </div>
            </div>
            <div className="row justify-content-center">
              <div className="col-lg-8">
                <blockquote className="blog-detail-blockquote mt-6 mt-lg-10 mb-6 mb-lg-10">
                  <p className="desc">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                    Mauris semper purus, at venenatis scelerisque nibh. Nisl sit
                    convallis accumsan integer lorem. Nibh nunc in nulla quis
                    pulvinar dictum. Eget nisi, praesent proin viverra.
                  </p>
                  <span className="user-name">BY Momen de tomas</span>
                  <Image
                    src="/images/modal-product.webp"
                    alt="Icon"
                    width={200}
                    height={200}
                  />
                </blockquote>
              </div>
            </div>
            <div className="row justify-content-center">
              <div className="col-lg-10">
                <p className="desc mb-6 mb-lg-10">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Gravida quis turpis feugiat sapien venenatis. Iaculis nunc
                  nisl risus mattis elit id lobortis. Proin erat fermentum
                  tempor elementum bibendum. Proin sed in nunc purus. Non duis
                  eu pretium dictumst sed habitant sit vitae eget. Nisi sit
                  lacus, fusce diam. Massa odio sit velit sed purus quis dolor.
                </p>
                <Image
                  src="/images/modal-product.webp"
                  alt="Image"
                  width={200}
                  height={200}
                />
              </div>
            </div>
          </div>
          <div className="section-space pb-0">
            <Link href="/product" className="product-banner-item">
              <Image
                src="/images/modal-product.webp"
                alt="Image-HasTech"
                width={200}
                height={200}
              />
            </Link>
          </div>
          <div className="row justify-content-between align-items-center pt-10 mt-4 section-space">
            <div className="col-sm-6">
              <Link href="/" className="blog-next-previous">
                <div className="thumb">
                  <span className="arrow">PREV</span>
                  <Image
                    src="/images/modal-product.webp"
                    alt="Image"
                    width={200}
                    height={200}
                  />
                </div>
                <div className="content">
                  <h4 className="title">
                    Lorem ipsum dolor amet, consectetur adipiscing.
                  </h4>
                  <h5 className="post-date">February 13, 2022</h5>
                </div>
              </Link>
            </div>
            <div className="col-sm-6">
              <Link href="/" className="blog-next-previous blog-next">
                <div className="thumb">
                  <span className="arrow">NEXT</span>
                  <Image
                    src="/images/modal-product.webp"
                    alt="Image"
                    width={200}
                    height={200}
                  />
                </div>
                <div className="content">
                  <h4 className="title">
                    Lorem ipsum dolor amet, consectetur adipiscing.
                  </h4>
                  <h5 className="post-date">February 13, 2022</h5>
                </div>
              </Link>
            </div>
          </div>
          <div className="blog-comment-form-wrap">
            <div className="row justify-content-center">
              <div className="col-lg-10">
                <h4 className="blog-comment-form-title">Comment</h4>
                <div className="blog-comment-form-info">
                  <div className="blog-comment-form-social">
                    <span>Share:</span>
                    <a
                      href="https://www.pinterest.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i className="fa fa-pinterest-p"></i>
                    </a>
                    <a
                      href="https://twitter.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i className="fa fa-twitter"></i>
                    </a>
                    <a
                      href="https://www.facebook.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i className="fa fa-facebook"></i>
                    </a>
                  </div>
                  <select className="blog-comment-form-select">
                    <option>Short By Newest</option>
                    <option value="1">Best</option>
                    <option value="2">Newest</option>
                    <option value="3">Oldest</option>
                  </select>
                </div>
                <div className="blog-comment-form">
                  <Image
                    src="/images/modal-product.webp"
                    alt="Image"
                    width={200}
                    height={200}
                  />
                  <textarea
                    className="blog-comment-control"
                    placeholder="type your comment"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="section-space">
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
                <Link href="/" className="thumb">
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
                    <Link href="/">
                      Lorem ipsum dolor sit amet consectetur adipiscing.
                    </Link>
                  </h4>
                  <ul className="meta">
                    <li className="author-info">
                      <span>By:</span>
                      <Link href="/blog">Tomas De Momen</Link>
                    </li>
                    <li className="post-date">February 13, 2022</li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-lg-4 mb-8">
              <div className="post-item">
                <Link href="/" className="thumb">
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
                    <Link href="/">
                      Lorem ipsum dolor sit amet consectetur adipiscing.
                    </Link>
                  </h4>
                  <ul className="meta">
                    <li className="author-info">
                      <span>By:</span>
                      <Link href="/blog">Tomas De Momen</Link>
                    </li>
                    <li className="post-date">February 13, 2022</li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-lg-4 mb-8">
              <div className="post-item">
                <Link href="/" className="thumb">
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
                    <Link href="/">
                      Lorem ipsum dolor sit amet consectetur adipiscing.
                    </Link>
                  </h4>
                  <ul className="meta">
                    <li className="author-info">
                      <span>By:</span>
                      <Link href="/blog">Tomas De Momen</Link>
                    </li>
                    <li className="post-date">February 13, 2022</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <NewsletterSection
        backgroundImage="/images/photos/bg1.webp"
        inputId="blog-details-newsletter-email"
      />
    </>
  );
}
