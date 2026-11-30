export default function Footer() {
  return (
    <footer className="w-full bg-white border-t border-blue-200 py-4">
      <div className="max-w-[100rem] mx-auto px-6">
        <div className="text-center">
          <p className="font-paragraph text-xs text-gray-500">
            © {new Date().getFullYear()} Hostel Room Expenses. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
