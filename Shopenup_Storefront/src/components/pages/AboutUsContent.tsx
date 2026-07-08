import Image from "next/image";
import Link from "next/link";

export default function AboutUsContent() {
  return (
    <>
      <section className="page-header-area">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-7 col-lg-7 col-xl-5">
              <div className="page-header-content">
                <div className="title-img">
                  <Image
                    src="/images/about-page/about-title.webp"
                    alt="Image"
                    width={500}
                    height={500}
                  />
                </div>
                <h2 className="page-header-title">We, are Brancy</h2>
                <h4 className="page-header-sub-title">
                  Best cosmetics provider
                </h4>
                <p className="page-header-desc">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit ut
                  aliquam, purus sit amet luctus venenatis.
                </p>
              </div>
            </div>
            <div className="col-md-5 col-lg-5 col-xl-7">
              <div className="page-header-thumb">
                <Image
                  src="/images/about-page/about1.webp"
                  alt="Image"
                  width={500}
                  height={500}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="funfact-area section-space">
        <div className="container">
          <div className="row mb-n6">
            <div className="col-sm-6 col-lg-4 mb-6">
              <div className="funfact-item">
                <div className="icon">
                  <Image
                    src="/images/about-page/about2.webp"
                    alt="Icon"
                    width={200}
                    height={200}
                  />
                </div>
                <h2 className="funfact-number">5000+</h2>
                <h6 className="funfact-title">Clients</h6>
              </div>
            </div>
            <div className="col-sm-6 col-lg-4 mb-6">
              <div className="funfact-item">
                <div className="icon">
                  <Image
                    src="/images/about-page/about3.webp"
                    alt="Icon"
                    width={200}
                    height={200}
                  />
                </div>
                <h2 className="funfact-number">250+</h2>
                <h6 className="funfact-title">Projects</h6>
              </div>
            </div>
            <div className="col-sm-6 col-lg-4 mb-6">
              <div className="funfact-item">
                <div className="icon">
                  <Image
                    src="/images/about-page/about4.webp"
                    alt="Icon"
                    width={200}
                    height={200}
                  />
                </div>
                <h2 className="funfact-number">1.5M+</h2>
                <h6 className="funfact-title">Revenue</h6>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* <div className="section-space">
        <div className="container">
          <div className="swiper brand-logo-slider-container">
            <div className="swiper-wrapper">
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
      </div> */}
      <section className="section-space pt-10 mb-n1">
        <div className="container">
          <div className="about-thumb text-center">
            <Image
              src="/images/about-page/about5.webp"
              alt="Image"
              width={500}
              height={500}
              className="d-inline-block"
            />
          </div>
          <div className="about-content">
            <h2 className="title">Best Cosmetics Provider</h2>
            <p className="desc">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. In vel
              arcu aliquet sem risus nisl. Neque, scelerisque in erat lacus
              ridiculus habitant porttitor. Malesuada pulvinar sollicitudin
              enim, quis sapien tellus est. Pellentesque amet vel maecenas nisi.
              In elementum magna nulla ridiculus sapien mollis volutpat sit.
              Arcu egestas massa consectetur felis urna porttitor ac.
            </p>
          </div>
        </div>
      </section>
      <div className="feature-area section-space">
        <div className="container">
          <div className="row mb-n9">
            <div className="col-md-6 col-lg-4 mb-8">
              <div className="feature-item">
                <h5 className="title">
                  <Image
                    src="/images/about-page/about6.webp"
                    alt="Icon"
                    width={50}
                    height={50}
                  />{" "}
                  Support Team
                </h5>
                <p className="desc">
                  Lorem ipsum dolor amet, consectetur adipiscing. Ac tortor enim
                  metus, turpis.
                </p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4 mb-8">
              <div className="feature-item">
                <h5 className="title">
                  <Image
                    src="/images/about-page/about7.webp"
                    alt="Icon"
                    width={50}
                    height={50}
                  />{" "}
                  Certification
                </h5>
                <p className="desc">
                  Lorem ipsum dolor amet, consectetur adipiscing. Ac tortor enim
                  metus, turpis.
                </p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4 mb-8">
              <div className="feature-item">
                <h5 className="title">
                  <Image
                    src="/images/about-page/about8.webp"
                    alt="Icon"
                    width={50}
                    height={50}
                  />{" "}
                  Natural Products
                </h5>
                <p className="desc">
                  Lorem ipsum dolor amet, consectetur adipiscing. Ac tortor enim
                  metus, turpis.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
