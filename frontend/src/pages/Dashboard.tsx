import {useState, useEffect} from "react";
import api from "../services/api";
import { Link } from "react-router-dom";

interface Category {
  _id: string;
  displayName: string;
}

function Dashboard() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [links, setLinks] = useState<any[]>([]);
  const [newLink, setNewLink] = useState("");
  const [linkName, setLinkName] = useState("");

  const username = localStorage.getItem("username");

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    try {
      const response = await api.post("/categories", { displayName: newCategory });
      if (response.data.success) {
        // Add new category to state to update UI instantly
        setCategories([...categories, response.data.data]);
        setNewCategory(""); // clear input
      } else {
        alert(response.data.message);
      }
    } catch (error: any) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to add category");
    }
  };
  
  const handleDeleteCategory = async (id: string) => {
    try {
      const response = await api.delete(`/categories/${id}`);

      if (response.data.id) {
        setCategories((prev) =>
          prev.filter((cat) => String(cat._id) !== String(id))
        );

        if (String(selectedCategory) === String(id)) {
          setSelectedCategory(null);
          setLinks([]);
        }
      } else {
        alert(response.data.message || "Category deletion failed");
      }
    } catch (error: any) {
      console.log(error);
      alert(error.response?.data?.message || "Delete failed");
    }
  };

  const [checkingHealth, setCheckingHealth] = useState(false);

  const handleCheckHealth = async () => {
    try {
      setCheckingHealth(true);

      const response = await api.post("/links/check-health");

      if (response.data.success) {
        // Update links with latest health information
        const updatedLinks = response.data.data;

        setLinks((currentLinks) =>
          currentLinks.map((link) => {
            const updatedLink = updatedLinks.find(
              (item: any) => item._id === link._id
            );

            return updatedLink || link;
          })
        );
      } else {
        alert(response.data.message);
      }
    } catch (error: any) {
      console.log(error);
      alert(error.response?.data?.message || "Health check failed");
    } finally {
      setCheckingHealth(false);
    }
  };

  const handleDeleteLink = async (id: string) => {
    try {
      const response = await api.delete(`/links/${id}`);
      if (response.data.success) {
        setLinks((prev) => prev.filter((link) => link._id !== id));
      }else{
        alert(response.data.message);
      }
    } catch (error: any) {
      console.log(error);
      alert(error.response?.data?.message || "Delete failed");
    }
  };

  const handleAddLink = async () => {
    if (!newLink.trim()) {
      alert("URL required");
      return;
    }

    try {
      const response = await api.post("/links", {
        categoryId: selectedCategory,
        name: linkName,            // new field for link name
        originalURL: newLink,     // correct field
      });
      if (!linkName.trim() || !newLink.trim()) {
        alert("Name and URL required");
        return;
      }

      if (response.data.success) {
        setLinks([...links, response.data.data]);
        setNewLink("");
        setLinkName("");
      } else {
        alert(response.data.message);
      }
    } catch (error: any) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to add link");
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");
        if (response.data.success) {
          setCategories(response.data.data);
        } else {
          alert(response.data.message);
        }
      } catch (error: any) {
        console.log(error);
        alert(error.response?.data?.message || "Failed to fetch categories");
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!selectedCategory) return;

    const fetchLinks = async () => {
      try {
        const response = await api.get(`/links/${selectedCategory}`);

        if (response.data.success) {
          setLinks(response.data.data);
        } else {
          alert(response.data.message);
        }
      } catch (error: any) {
        console.log(error);
        alert(error.response?.data?.message || "Failed to fetch links");
      }
    };

    fetchLinks();
  }, [selectedCategory]);

  return (
    <div className="h-screen flex flex-col">
      
      {/* Header */}
      <nav className="flex items-center justify-between bg-blue-500 text-white border-b border-slate-200 px-6 py-4 shadow-sm">
        {/* Logo / Brand Section */}
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">
            <span className="text-white">LinkNest</span>
            <Link to="/monitoring" className="text-white hover:text-blue-100 transition-colors cursor-pointer">&nbsp;{username || "Dashboard"}</Link>
          </h1>
        </div>

        {/* Actions Section */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("username");
              window.location.href = "/login";
            }}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-md transition-colors duration-200"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-4 w-4" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </nav>

      {/* Body */}
      <div className="flex flex-1">
        
        {/* Sidebar */}
        <div className="w-1/4 bg-gray-100 p-4">
          <h2 className="font-semibold mb-2">Categories</h2>

          <div className="mb-4">
            <input
              type="text"
              placeholder="New category"
              className="border p-1 rounded w-full"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            />
            <button
              className="bg-blue-500 text-white mt-2 px-2 py-1 rounded w-full hover:bg-blue-600"
              onClick={handleAddCategory}
            >
              Add
            </button>
          </div>

          {categories.length === 0 ? (
            <p className="text-sm text-gray-500">No categories yet</p>
          ) : (
            <ul>
              {categories.map((cat) => (
                <div key={cat._id} className={`flex justify-between items-center gap-2 p-1 cursor-pointer ${ selectedCategory === cat._id ? "bg-gray-300" : "hover:bg-gray-200"}`} onClick={() => setSelectedCategory(cat._id)}>
                  <span className="min-w-0 flex-1 truncate" title={cat.displayName}>{cat.displayName}</span>
                  <button type="button" onClick={(e) => {e.stopPropagation(); handleDeleteCategory(cat._id);}} className="shrink-0 text-red-500 text-sm hover:underline">Delete</button> 
                </div>
              ))}
            </ul>
          )}
          <div className="flex-1 p-4">
            <h2 className="font-semibold">Links</h2>
            {selectedCategory ? (<p className="text-sm text-gray-500">Showing links for selected category</p>) : (<p className="text-sm text-gray-500">Select a category</p>)}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4">
          <h2 className="font-semibold mb-2">Links</h2>
          {selectedCategory && (
            <button onClick={handleCheckHealth} disabled={checkingHealth} className="bg-blue-500 text-white px-3 py-2 rounded mb-3 hover:bg-blue-600 disabled:opacity-50">
              {checkingHealth ? "Checking..." : "Check Health"}
            </button>
          )}

          {!selectedCategory ? (
            <p className="text-sm text-gray-500">Select a category</p>
          ) : links.length === 0 ? (
            <p className="text-sm text-gray-500">No links yet</p>
          ) : (
            <ul>
              {links.map((link) => (
                <div
                  key={link._id}
                  className="flex justify-between items-center p-2 border rounded mb-2"
                >
                  <div>
                    <p className="text-sm text-gray-500">
                      Short: 
                      <a
                        href={`${import.meta.env.VITE_BACKEND_URL}/${link.shortCode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 ml-1"
                      >
                        {link.shortCode}
                      </a>
                    </p>
                    <p className="text-sm text-gray-500">
                      Name:
                      <a
                        href={link.originalURL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 ml-1"
                      >
                        {link.name || link.originalURL} {/* show name if exists, else URL */}
                      </a>
                    </p>
                    <p className="text-xs text-gray-400"> Clicks: {link.clickCount} </p>
                    <p className="text-xs mt-1">
                      Health:{" "}
                      <span
                        className={`font-medium ${
                          link.healthStatus === "healthy"
                            ? "text-green-600"
                            : link.healthStatus === "broken"
                            ? "text-red-600"
                            : link.healthStatus === "unreachable"
                            ? "text-orange-600"
                            : "text-gray-500"
                        }`}
                      >
                        {link.healthStatus || "unknown"}
                      </span>
                    </p>

                    {link.httpStatusCode && (
                      <p className="text-xs text-gray-400">
                        HTTP Status: {link.httpStatusCode}
                      </p>
                    )}
                    <button
                      onClick={() => navigator.clipboard.writeText(`${import.meta.env.VITE_BACKEND_URL}/${link.shortCode}`)}
                      className="text-xs text-blue-500 ml-2"
                    >
                      Copy
                    </button>
                  </div>

                  <button
                    onClick={() => handleDeleteLink(link._id)}
                    className="text-red-500 text-sm"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </ul>
          )}

          {selectedCategory && (
            <div className="mb-4">
              <input
                type="text"
                placeholder="Enter URL"
                className="border p-2 rounded w-full mb-2"
                value={newLink}
                onChange={(e) => setNewLink(e.target.value)}
              />

              <input
                type="text"
                placeholder="Enter name (e.g., Google, Docs)"
                className="border p-2 rounded w-full mb-2"
                value={linkName}
                onChange={(e) => setLinkName(e.target.value)}
              />

              <button
                onClick={handleAddLink}
                className="bg-blue-500 text-white px-3 py-1 rounded"
              >
                Add Link
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Dashboard;