import Button from "@/components/Button";
import { HomepageContent, OrderStep } from "@/data/homepage";

interface RecipesProps {
  content: HomepageContent;
  steps: OrderStep[];
}

export default function Recipes({ content, steps }: RecipesProps) {
  const displaySteps = steps.slice(0, 3);

  return (
    <section
      id="order"
      className="border-y border-mang-brown/10 bg-mang-cream px-6 sm:px-12 lg:px-20 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 max-w-2xl sm:mb-16">
          <h2 className="menu-title-3d text-5xl sm:text-6xl lg:text-7xl">
            {content.howToOrderTitle}
          </h2>
          <p className="mt-5 max-w-xl text-[15px] leading-7 text-mang-brown-mid">
            {content.howToOrderSubtitle}
          </p>
        </div>

        <ol className="grid gap-0 sm:grid-cols-3 sm:gap-10">
          {displaySteps.map((item) => (
            <li
              key={item.id}
              className="border-t border-mang-brown/15 py-7 sm:border-t-0 sm:py-0"
            >
              <p className="tracked-label text-mang-brown-mid">
                Step {item.stepNumber}
              </p>
              <h3 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-mang-brown">
                {item.title}
              </h3>
              <p className="mt-3 max-w-xs text-[15px] leading-7 text-mang-brown-mid">
                {item.description}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-12">
          <Button href="/shop" variant="brown" pop>
            {content.howToOrderButtonText}
          </Button>
        </div>
      </div>
    </section>
  );
}
