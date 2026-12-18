import { motion } from "framer-motion";
import { Star } from "lucide-react";
import testimonialAvatar from "@/assets/testimonial-avatar.webp";

const testimonials = [
  {
    quote: "From notes to a first draft.",
    description: "I paste in rough notes and leave with something I can actually edit.",
    author: "Sample quote",
    company: "Writer",
    rating: 5,
  },
  {
    quote: "It asks the right questions.",
    description: "Three questions in, my vague idea had become a real brief.",
    author: "Sample quote",
    company: "Product designer",
    rating: 5,
  },
  {
    quote: "Everything in one place.",
    description: "Projects keep my chats and notes together, so I can pick up where I left off.",
    author: "Sample quote",
    company: "Researcher",
    rating: 5,
  },
  {
    quote: "A blank page, but less blank.",
    description: "Starting is the hard part. Hive gets me past it.",
    author: "Sample quote",
    company: "Student",
    rating: 5,
  },
  {
    quote: "Great for tricky topics.",
    description: "It breaks a big question into parts I can work through.",
    author: "Sample quote",
    company: "Analyst",
    rating: 5,
  },
  {
    quote: "My research notebook.",
    description: "I pin the chats I return to and find the rest with search.",
    author: "Sample quote",
    company: "Founder",
    rating: 5,
  },
];

const TestimonialsSection = () => {
  return (
    <section className="py-12 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Featured Testimonial */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h3 className="text-2xl md:text-3xl lg:text-[48px] lg:leading-none font-medium text-foreground leading-[1.2] mb-8 max-w-4xl mx-auto">
            "Hive is where my half-formed ideas turn into first drafts"
          </h3>
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-full bg-muted overflow-hidden">
              <img 
                src={testimonialAvatar} 
                alt="Martha Punla"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col items-center">
              <p className="text-base font-medium text-foreground">Sample quote</p>
              <p className="text-sm text-muted-foreground">Replace with a real customer</p>
            </div>
          </div>
        </motion.div>

        {/* Auto-scrolling Testimonials */}
        <div className="relative">
          {/* Left fade */}
          <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          {/* Right fade */}
          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
          <div className="overflow-hidden">
          <motion.div
            className="flex gap-4"
            animate={{
              x: ["0%", "-50%"],
            }}
            transition={{
              x: {
                duration: 30,
                repeat: Infinity,
                ease: "linear",
              },
            }}
          >
            {[...testimonials, ...testimonials].map((testimonial, index) => (
              <div
                key={index}
                className="bg-secondary/50 rounded-[20px] p-2 flex flex-col flex-shrink-0 w-[280px] sm:w-[350px]"
              >
                {/* Content Container */}
                <div
                  className="bg-card rounded-[16px] p-5 mb-2"
                  style={{
                    boxShadow: '0px 1px 4px rgba(12, 12, 13, 0.1), 0px 1px 4px rgba(12, 12, 13, 0.05)'
                  }}
                >
                  {/* Stars */}
                  <div className="flex gap-1 mb-6">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-accent text-accent" />
                    ))}
                  </div>

                  {/* Quote Title */}
                  <h3 className="text-[18px] font-semibold text-foreground mb-3 leading-snug">
                    "{testimonial.quote}"
                  </h3>

                  {/* Description */}
                  <p className="text-[15px] text-muted-foreground leading-relaxed">
                    {testimonial.description}
                  </p>
                </div>

                {/* Author */}
                <p className="text-[12px] text-muted-foreground px-3 py-4">
                  — {testimonial.author}, {testimonial.company}
                </p>
              </div>
            ))}
          </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
