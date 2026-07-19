function Header() {

  return (
    <header className="w-full flex justify-center">
      <div className="flex items-center px-6 h-14 w-[100%] flex-row">
        <a href="/" className="text-3xl font-medium text-black">Molrat</a>
        <a href="/home" onClick={(event) => { event.preventDefault(); window.location.assign('/home'); }} className="ml-auto p-1.5 px-4.5 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors">
          Explore the Molrat Environment
        </a>
        
      </div>
    </header>
  );
}

export default Header;

