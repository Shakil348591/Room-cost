export default function Footer() {
  return (
    <footer className="w-full bg-secondary py-8">
      <div className="max-w-[100rem] mx-auto px-8">
        <div className="text-center">
          <p className="font-paragraph text-sm text-secondary-foreground/60">
            © {new Date().getFullYear()} Habit Tracker. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
