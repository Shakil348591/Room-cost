export default function Footer() {
  return (
    <footer className="w-full bg-secondary py-12">
      <div className="max-w-[100rem] mx-auto px-8">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h3 className="font-heading text-2xl text-secondary-foreground mb-3">
              प्रगति ट्रैकर
            </h3>
            <p className="font-paragraph text-base text-secondary-foreground/80">
              अपनी यात्रा को ट्रैक करें और बेहतर कल की ओर बढ़ें
            </p>
          </div>
          
          <div className="text-left md:text-right">
            <p className="font-paragraph text-sm text-secondary-foreground/60">
              © {new Date().getFullYear()} प्रगति ट्रैकर। सर्वाधिकार सुरक्षित।
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
