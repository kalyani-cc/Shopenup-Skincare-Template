import BrancyNewsletterForm from "@/components/forms/BrancyNewsletterForm";

const DEFAULT_NEWSLETTER_BG = encodeURI("/images/home page/newsletter-bg.png");

type NewsletterSectionProps = {
  backgroundImage?: string;
  title?: string;
  description?: string;
  inputId?: string;
};

export default function NewsletterSection({
  backgroundImage = DEFAULT_NEWSLETTER_BG,
  title = "Join with us",
  description = "Lorem ipsum dolor sit amet, consectetur adipiscing elit ut aliquam.",
  inputId = "home-newsletter-email",
}: NewsletterSectionProps) {
  return (
    <section className="section-space pt-0">
      <div className="container">
        <div
          className="newsletter-content-wrap"
          data-bg-img={backgroundImage}
          style={{ backgroundImage: `url("${backgroundImage}")` }}
        >
          <div className="newsletter-content">
            <div className="section-title mb-0">
              <h2 className="title">{title}</h2>
              <p>{description}</p>
            </div>
          </div>
          <BrancyNewsletterForm inputId={inputId} />
        </div>
      </div>
    </section>
  );
}
