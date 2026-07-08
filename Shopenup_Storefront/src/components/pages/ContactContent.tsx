import { FiPhone, FiMail, FiMapPin } from "react-icons/fi";
import ContactFormSection from "@/components/contact/ContactFormSection";

export default function ContactContent() {
  return (
    <>
      <section className="contact-area">
        <div className="container">
          <div className="row">
            <div className="offset-lg-6 col-lg-6">
              <div className="section-title position-relative">
                <h2 className="title">Get in touch</h2>
                <p className="m-0">
                  Lorem ipsum dolor sit amet, consectetur adipiscing aliquam,
                  purus sit amet luctus venenatis
                </p>
                <div className="line-left-style mt-4 mb-1"></div>
              </div>
              <ContactFormSection />
            </div>
          </div>
        </div>
        <div
          className="contact-left-img"
          data-bg-img="images/contact-page/contact1.png"
          style={{ backgroundImage: "url(/images/contact-page/contact1.png)" }}
        ></div>
      </section>
      <section className="section-space">
  <div className="container">
    <div className="contact-info">
      <div className="contact-info-item">
        <FiPhone className="contact-icon" />
        <div>+11 0203 03023</div>
        
      </div>

      <div className="contact-info-item">
        <FiMail className="contact-icon" />
        <div>example@demo.com</div>
       
      </div>

      <div className="contact-info-item mb-0">
        <FiMapPin className="contact-icon" />
        <p>Sunset Beach, North Carolina (NC), 28468</p>
      </div>
    </div>
  </div>
</section>
      <div className="map-area">
        <iframe src="https://www.google.com/maps/embed"></iframe>
      </div>
    </>
  );
}
