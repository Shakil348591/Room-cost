import ContactMenu from '@/components/ContactMenu';

export default function Header() {
  return (
    <header className="w-full bg-blue-100 border-b border-blue-200 sticky top-0 z-30">
      <div className="max-w-[100rem] mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <span className="font-paragraph text-lg font-semibold text-gray-800">Room No 602 Ration cost</span>
          <ContactMenu />
        </div>
      </div>
    </header>
  );
}
