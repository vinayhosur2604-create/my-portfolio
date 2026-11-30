/* Single place to edit site content. Used by every page. */
window.SITE = {
  NAME: "VINAY",
  WELCOME: "WELCOME TO MY PORTFOLIO",
  ROLES: ["DEVELOPER", "CREATOR", "TECHNOLOGY ENTHUSIAST"],
  LINES: ["Building Ideas.", "Crafting Experiences.", "Exploring Technology."],
  CTA: ["LET\u2019S BUILD", "SOMETHING", "EXTRAORDINARY."],
  AFFILIATION: ["CSE STUDENT", "MVJ COLLEGE OF ENGINEERING"],
  ABOUT: [
    "I\u2019m Vinay, a Computer Science and Engineering student at MVJ College of Engineering. I like turning ideas into things that people can open, use and enjoy.",
    "I think of myself as a developer, a creator and a technology enthusiast. I build ideas, craft experiences and keep exploring new technology.",
    "This portfolio is where that work lives. Browse the projects to see what I\u2019ve built so far, or get in touch if you want to build something extraordinary together."
  ],
  // Fill these in. An icon or link only appears when its value is set.
  SOCIALS: { github: "https://github.com/vinayhosur2604-create", email: "vinayhosur2604@gmail.com", linkedin: "https://www.linkedin.com/in/vinay-hosur-3814ab3b1?utm_source=share_via&utm_content=profile&utm_medium=member_android", instagram: "https://www.instagram.com/_sapphire_04_07_2007/", whatsapp: "https://wa.me/919380689847" },   // e.g. "https://github.com/you", "you@mail.com", "https://linkedin.com/in/you"
  PAGES: { home: "index-hero-scene.html", about: "about.html", projects: "projects.html", contact: "contact.html" },
  SUPABASE: {
    url: "https://covjdvuoztxwntahfngf.supabase.co", anonKey: "sb_publishable_3N1_dyP41FpLEf0yvR9YDg_ZO6vRRKx", table: "projects",
    publishedColumn: "published", orderBy: "created_at", bucket: "project-images", previewFunction: "site-preview",
    fields: {   // first matching column wins
      title: ["title", "name"], description: ["description"],
      image: ["cover_image_url", "image_url", "thumbnail_url", "preview_image_url"],
      tech: ["tech_stack", "technologies", "tags"], github: ["github_url", "repo_url"], live: ["live_url", "project_url", "demo_url"]
    }
  },
  FX: { introEnabled: true, introSpeed: 1, particles: 1, camera: 1 }   // 0 = off, 1 = default, 2 = intense
};
