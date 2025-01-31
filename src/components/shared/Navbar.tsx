interface NavbarProps {
    selectedTab: string;
    setSelectedTab: (tab: string) => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
  }
  
  const Navbar: React.FC<NavbarProps> = ({
    selectedTab,
    setSelectedTab,
    searchQuery,
    setSearchQuery,
  }) => {
    return (
      <div className="w-full flex items-center justify-between px-3 py-2 rounded-lg">
        <div className="flex gap-2">
          {[
            "All",
            "Performance",
            "Processor",
            "GPU",
            "Network",
            "Premium",
            "Free",
            "Favourites",
          ].map((item, index) => (
            <button
              key={index}
              onClick={() => setSelectedTab(item)}
              className={`text-xs font-medium px-3 py-2 rounded-lg transition-colors ${
                selectedTab === item
                  ? "bg-[#5B2AAB] text-white"
                  : "bg-[rgba(255,255,255,0.03)] text-[rgba(255,255,255,0.5)] hover:bg-gray-800 hover:text-white"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
  
        <div className="flex items-center w-60 px-2 py-1 bg-transparent border border-[#4e4e4e] rounded-lg">
          <img
            src="/assets/icons/search.png"
            alt="Search Icon"
            className="w-3 h-3 opacity-50"
          />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery} // Bind the value
            onChange={(e) => setSearchQuery(e.target.value)} // Handle input change
            className="bg-transparent text-[rgba(255,255,255,0.5)] border-none text-xs focus:outline-none flex-1"
          />
        </div>
      </div>
    );
  };
  
  export default Navbar;
  