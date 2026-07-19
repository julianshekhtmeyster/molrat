function Header() {
  return (
    <div className="w-full min-h-13 max-h-13 border-b border-b-gray-200 flex items-center justify-center">
      <div className="w-[500px] bg-gray-50 border border-gray-300 rounded flex items-center select-none">
        <i className="fa-solid fa-magnifying-glass text-gray-400 text-sm ml-2" />
        <input placeholder="Explore local projects..." className="py-2 text-sm mx-2 flex-grow outline-none bg-transparent" />
        <span className="px-3 py-1 text-sm text-gray-500 mr-1">Local mode</span>
      </div>
    </div>
  );
}

export default Header;
