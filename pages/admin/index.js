import React, { useState, useEffect } from 'react';
import {addCategory, updateCategory, deleteCategory} from '@/lib/category_fn';
import {addItem, deleteItem} from '@/lib/items_fn';
import {
    LayoutDashboard,
    ShoppingCart,
    Palette,
    Menu,
    X,
    Trash2,
    CheckCircle,
    Eye,
    Plus,
    Edit3,
    Server,
    Users,
    Activity,
    ArrowLeft,
    MessageSquare,
    Globe,
    Image as ImageIcon,
    Star,
    Phone,
    Lock
} from 'lucide-react';
import SEOHeader from '@/components/SEOHeader'


const addEditData = async (type,data) => {
    const res = await fetch(`/api/admin/edit?type=${type}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await res.json();
};
const getEditData = async (type) => {
    try {
      const res = await fetch(`/api/get?type=${type}`);
      
      if (!res.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await res.json();
      return data;
    } catch (error) {
      console.error("Error fetching creations:", error);
    }
};
const deleteEditData = async (type,id) => {
    const res = await fetch(`/api/admin/edit?type=${type}&id=${id}`, {
      method: 'DELETE',
    });
    return await res.json();
};


const updateOrder = async (id, dataToUpdate) => {
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...dataToUpdate }),
      });
  
      if (!res.ok) throw new Error('Failed to update order');
      
      return await res.json();
    } catch (error) {
      console.error(error);
      alert("Update Failed!");
    }
  };
  
  // 2. Order එකක් Delete කරන්න
const deleteOrder = async (id) => {
    try {
      const res = await fetch(`/api/admin/orders?id=${id}`, {
        method: 'DELETE',
      });
  
      if (!res.ok) throw new Error('Failed to delete order');
  
      return await res.json();
    } catch (error) {
      console.error(error);
      alert("Delete Failed!");
    }
};
const updateMessageReadStatus = async (id, isRead) => {
    try {
      const res = await fetch('/api/admin/msg', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: id, 
          read: isRead // true or false
        }),
      });
  
      if (!res.ok) throw new Error('Failed to update status');
  
      const data = await res.json();
      return data;
    } catch (error) {
      console.error("Error updating message:", error);
      return null;
    }
};
// 3. Message එකක් Delete කිරීම
const deleteMessage = async (id) => {
    try {
      const res = await fetch(`/api/admin/msg?id=${id}`, {
        method: 'DELETE',
      });
  
      if (!res.ok) throw new Error('Failed to delete message');
  
      return await res.json();
    } catch (error) {
      console.error(error);
      alert("Message Delete Failed!");
    }
};
export default function SmartAdminPanel() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // Dashboard State
    const [stats, setStats] = useState({ visits: "loading...", serverStatus: 'Stable', cpu: 12 });

    // Data States
    const [orders, setOrders] = useState([]);
    const [completedOrders, setCompletedOrders] = useState([]);
    const [creations, setCreations] = useState([]);
    const [banners, setBanners] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [portfolio, setPortfolio] = useState([]);
    const [messages, setMessages] = useState([]);

    // Notification Badge States (New)
    const [newOrdersCount, setNewOrdersCount] = useState(0);
    const [newMessagesCount, setNewMessagesCount] = useState(0);

    // UI/Interaction States
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [confirmAction, setConfirmAction] = useState(null);
    const [viewingCreationId, setViewingCreationId] = useState(null);

    // Unified Modal State
    const [modalType, setModalType] = useState(null); 
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({});

    
    const fetchVisitCount = async () => {
        try {
            const res = await fetch('/api/visits'); 
            if (!res.ok) throw new Error('Failed to fetch');
            const data = await res.json();
            return data.count;
        } catch (error) {
            console.error("Error:", error);
            return null; 
        }
    };
    
    // --- Initial Data Fetching ---
    useEffect(() => {
        const fetchMsg = async () => {
            try {
                const res = await fetch('/api/admin/msg'); 
                if (!res.ok) throw new Error('Failed to fetch');
                const data = await res.json();
                setMessages(data);

                // Check for new messages using localStorage
                const storedMsgIds = JSON.parse(localStorage.getItem('seenMessageIds') || '[]');
                const currentMsgIds = data.map(m => m.id);
                // Count IDs that are in the fetched data but NOT in localStorage
                const newCount = currentMsgIds.filter(id => !storedMsgIds.includes(id)).length;
                setNewMessagesCount(newCount);

            } catch (error) {
                console.error("Error:", error);
            }
        };
        fetchMsg();

        const fetchCreations = async () => {
          try {
            const res = await fetch('/api/getcat');
            if (!res.ok) throw new Error('Network response was not ok');
            const data = await res.json();
            setCreations(data);
          } catch (error) {
            console.error("Error fetching creations:", error);
          }
        };

        const getdata = async (type) => {
            try {
              const data = await getEditData(type);
              if(type === 'banner') setBanners(data);
              if(type === 'review') setReviews(data);
              if(type === 'portfolio') setPortfolio(data);
            } catch (error) {
              console.error("Error fetching data:", error);
            }
        };

        fetchCreations();
        ['banner','review','portfolio'].forEach(e => {
            getdata(e);
        });

        const fetchOrders = async () => {
            try {
              const res = await fetch('/api/admin/orders');
              const data = await res.json();
              
              const activeOrders = data.filter(o => o.status !== "completed");
              setOrders(activeOrders);
              setCompletedOrders(data.filter(o => o.status == "completed"));

              // Check for new orders using localStorage
              const storedOrderIds = JSON.parse(localStorage.getItem('seenOrderIds') || '[]');
              const currentOrderIds = activeOrders.map(o => o.id);
              // Count IDs that are in the fetched data but NOT in localStorage
              const newCount = currentOrderIds.filter(id => !storedOrderIds.includes(id)).length;
              setNewOrdersCount(newCount);

            } catch (error) {
              console.error("Error fetching orders:", error);
            }
        };
        fetchOrders();
        
    }, []);

    // --- Real-time Updates ---
    useEffect(() => {
        const updateMockData = () => {
            setStats(prev => ({
                ...prev, 
                cpu: Math.floor(Math.random() * 5) + 10,
                serverStatus: Math.random() > 0.9 ? 'High Load' : 'Online'
            }));
        };
        updateMockData(); 
        const interval = setInterval(updateMockData, 3000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const updateVisits = async () => {
            const count = await fetchVisitCount();
            if (count !== null) {
                setStats(prev => ({ ...prev, visits: count }));
            }
        };
        updateVisits(); 
        const interval = setInterval(updateVisits, 10000);
        return () => clearInterval(interval);
    }, []);


    // --- Custom Tab Switching Logic (Saves to LocalStorage) ---
    const handleTabSwitch = (tabId) => {
        setActiveTab(tabId);

        // If user clicks 'orders', save current IDs to LS and clear badge
        if (tabId === 'orders') {
            const currentIds = orders.map(o => o.id);
            localStorage.setItem('seenOrderIds', JSON.stringify(currentIds));
            setNewOrdersCount(0);
        }

        // If user clicks 'messages', save current IDs to LS and clear badge
        if (tabId === 'messages') {
            const currentIds = messages.map(m => m.id);
            localStorage.setItem('seenMessageIds', JSON.stringify(currentIds));
            setNewMessagesCount(0);
        }
    };


    // --- Generic Handlers ---
    const handleDelete = (type, id) => {
        setConfirmAction({ type, id });
    };

    const executeConfirmAction = async () => {
        if (!confirmAction) return;
        const { type, id } = confirmAction;

        if (type === 'delete_order') {
            await deleteOrder(id);
            setOrders(orders.filter(o => o.id !== id));
        }
        else if (type === 'delete_message') {
            await deleteMessage(id);
            setMessages(messages.filter(m => m.id !== id)); // List එකෙන් අයින් කරනවා
            if (selectedMessage && selectedMessage.id === id) {
                setSelectedMessage(null); // Modal එක open වෙලා නම් close කරනවා
            }
        }
         else if (type === 'delete_completed_order') {
            // New logic to delete completed orders
            await deleteOrder(id); 
            setCompletedOrders(completedOrders.filter(o => o.id !== id));
        } else if (type === 'complete_order') {
            const orderToMove = orders.find(o => o.id === id);
            if (orderToMove) {
                setOrders(orders.filter(o => o.id !== id));
                await updateOrder(id, {status: 'completed'});
                setCompletedOrders([...completedOrders, { ...orderToMove, status: 'completed' }]);
            }
        } else if (type === 'delete_creation_cat') {
            deleteCategory(id);
            setCreations(creations.filter(c => c.id !== id));
        } else if (type === 'delete_creation_item') {
            const updatedCreations = creations.map(c => {
                if (c.id === viewingCreationId) {
                    return { ...c, items: c.items.filter(i => i.id !== id) };
                }
                return c;
            });
            deleteItem(viewingCreationId, id);
            setCreations(updatedCreations);
        } else if (type === 'delete_banner') {
            deleteEditData('banner', id);
            setBanners(banners.filter(b => b.id !== id));
        } else if (type === 'delete_review') {
            deleteEditData('review', id);
            setReviews(reviews.filter(r => r.id !== id));
        } else if (type === 'delete_portfolio') {
            deleteEditData('portfolio', id);
            setPortfolio(portfolio.filter(p => p.id !== id));
        }

        setConfirmAction(null);
    };

    // --- Modal & Form Handlers ---
    const openModal = (type, item = null) => {
        setModalType(type);
        setEditingItem(item);
        if (item) {
            setFormData({ ...item });
        } else {
            if (type === 'review') setFormData({ name: '', role: '', text: '', stars: 5 });
            else if (type === 'portfolio') setFormData({ src: '', cat: '' });
            else setFormData({ title: '', description: '', image: '', price: '', desc: '' });
        }
    };

    const closeModal = () => {
        setModalType(null);
        setEditingItem(null);
        setFormData({});
    };

    const handleSave =  () => {
        const id = editingItem ? editingItem.id : Date.now();
        const data = { ...formData, id };

        if (modalType === 'creation_cat') {
            if (editingItem) {
                updateCategory({ ...data });
                setCreations(creations.map(c => c.id === id ? data : c));
            } else {
                addCategory({ ...data });
                setCreations([...creations, { ...data, items: [] }]);
            }
        } else if (modalType === 'creation_item') {
            const updatedCreations = creations.map(c => {
                if (c.id === viewingCreationId) {
                    const updatedItems = editingItem
                        ? c.items.map(i => i.id === id ? data : i)
                        : [...c.items, data];
                    return { ...c, items: updatedItems };
                }
                return c;
            });
            addItem(viewingCreationId, { ...data });
            setCreations(updatedCreations);
        } else if (modalType === 'banner') {
            if (editingItem) setBanners(banners.map(b => b.id === id ? data : b));
            else setBanners([...banners, data]);
            addEditData('banner', { ...data });
        } else if (modalType === 'review') {
            if (editingItem) setReviews(reviews.map(r => r.id === id ? data : r));
            else setReviews([...reviews, data]);
            addEditData('review', { ...data });
        } else if (modalType === 'portfolio') {
            if (editingItem) setPortfolio(portfolio.map(p => p.id === id ? data : p));
            else setPortfolio([...portfolio, data]);
            addEditData('portfolio', { ...data });
        }
        closeModal();
    };

    // --- Message Handlers ---
    const handleMessageClick = (msg) => {
        updateMessageReadStatus(msg.id, true);
        const updatedMessages = messages.map(m => m.id === msg.id ? { ...m, read: true } : m);
        setMessages(updatedMessages);
        setSelectedMessage(msg);
    };


    // --- Render Components ---

    // 1. Dashboard Tab
    const renderDashboard = () => (
        <div className="space-y-6 animate-fadeIn">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg hover:scale-105 transition duration-300">
                    <div className="flex justify-between items-center">
                        <div><p className="text-blue-100 text-sm font-medium">Today's Visits</p><h3 className="text-4xl font-bold mt-2">{stats.visits}</h3></div>
                        <Users size={48} className="opacity-50" />
                    </div>
                </div>
                <div className={`rounded-2xl p-6 text-white shadow-lg hover:scale-105 transition duration-300 ${stats.serverStatus === 'Online' ? 'bg-gradient-to-r from-green-500 to-emerald-600' : 'bg-gradient-to-r from-red-500 to-pink-600'}`}>
                    <div className="flex justify-between items-center">
                        <div><p className="text-green-100 text-sm font-medium">Server Status</p><h3 className="text-3xl font-bold mt-2">{stats.serverStatus}</h3></div>
                        <Activity size={48} className="opacity-50" />
                    </div>
                </div>
                <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg hover:scale-105 transition duration-300">
                    <div className="flex justify-between items-center">
                        <div><p className="text-purple-100 text-sm font-medium">CPU Usage</p><h3 className="text-4xl font-bold mt-2">{stats.cpu}%</h3></div>
                        <Server size={48} className="opacity-50" />
                    </div>
                </div>
            </div>
        </div>
    );

    // 2. Orders Tab
    const renderOrders = () => (
        <div className="space-y-8 animate-fadeIn">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Order Management</h2>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                    <h3 className="text-xl font-semibold text-orange-600 flex items-center gap-2">
                        {orders.length > 0 && <div className="w-2 h-2 rounded-full bg-orange-500 animate-ping"></div>}
                        Pending Orders
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm uppercase">
                            <tr><th className="p-4">ID</th><th className="p-4">Category</th><th className="p-4">Creation</th><th className="p-4">Contact</th><th className="p-4 text-center">Actions</th></tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {orders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                    <td className="p-4 font-mono text-sm dark:text-gray-300">#{order.id}</td>
                                    <td className="p-4 font-medium dark:text-white">{order.category}</td>
                                    <td className="p-4 text-gray-600 dark:text-gray-300">{order.itemTitle}</td>
                                    <td className="p-4 text-blue-600 dark:text-blue-400 font-semibold">{order.contact}</td>
                                    <td className="p-4 flex justify-center gap-3">
                                        <button onClick={() => setSelectedOrder(order)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-full cursor-pointer"><Eye size={20} /></button>
                                        <button onClick={() => handleDelete('complete_order', order.id)} className="p-2 text-green-500 hover:bg-green-50 rounded-full cursor-pointer"><CheckCircle size={20} /></button>
                                        <button onClick={() => handleDelete('delete_order', order.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-full cursor-pointer"><Trash2 size={20} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            
            {/* Completed Orders History with Delete Option */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 opacity-90 hover:opacity-100 transition-opacity">
                <h3 className="text-xl font-semibold text-green-600 mb-4">Completed Orders History</h3>
                {completedOrders.length > 0 ? (
                    <div className="grid gap-2">
                        {completedOrders.map(o => (
                            <div key={o.id} className="p-2 bg-gray-50 dark:bg-gray-700/30 rounded flex justify-between items-center group">
                                <div>
                                    <span className="text-gray-500 font-mono mr-3">#{o.id}</span>
                                    <span className="dark:text-gray-300">{o.itemTitle} | {o.contact}</span>
                                </div>
                                <button 
                                    onClick={() => handleDelete('delete_completed_order', o.id)} 
                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-full transition-colors cursor-pointer"
                                    title="Delete from history"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                ) : <p className="text-gray-400 text-sm">No completed orders yet.</p>}
            </div>
        </div>
    );

    // 3. Creations Tab
    const renderCreations = () => {
        if (viewingCreationId) {
            const activeCreation = creations.find(c => c.id === viewingCreationId);
            if (!activeCreation) return setViewingCreationId(null);
            return (
                <div className="animate-fadeIn">
                    <button onClick={() => setViewingCreationId(null)} className="flex items-center gap-2 mb-6 text-gray-600 dark:text-gray-300 hover:text-blue-600 transition-colors font-medium cursor-pointer"><ArrowLeft size={20} /> Back</button>
                    <div className="flex justify-between items-end mb-8">
                        <div><h2 className="text-3xl font-bold text-gray-800 dark:text-white">{activeCreation.title}</h2></div>
                        <button onClick={() => openModal('creation_item')} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg shadow-lg flex items-center gap-2 transform hover:scale-105 cursor-pointer"><Plus size={20} /> Add Item</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {activeCreation.items.map(item => (
                            <div key={item.id} className="group bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all border border-transparent hover:border-blue-200">
                                <div className="h-48 overflow-hidden relative">
                                    <img src={item.image} alt={item.title} className="w-full h-full object-cover transform group-hover:scale-110 transition duration-500" />
                                    <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => openModal('creation_item', item)} className="p-2 bg-white/90 text-blue-600 rounded-full shadow hover:bg-blue-600 hover:text-white cursor-pointer"><Edit3 size={16} /></button>
                                        <button onClick={() => handleDelete('delete_creation_item', item.id)} className="p-2 bg-white/90 text-red-600 rounded-full shadow hover:bg-red-600 hover:text-white cursor-pointer"><Trash2 size={16} /></button>
                                    </div>
                                </div>
                                <div className="p-4"><h3 className="font-bold text-lg dark:text-white">{item.title}</h3><p className="text-gray-500 text-sm line-clamp-2">{item.description}</p></div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }
        return (
            <div className="animate-fadeIn">
                <div className="flex justify-between items-end mb-8">
                    <div><h2 className="text-3xl font-bold text-gray-800 dark:text-white">Creation Categories</h2></div>
                    <button onClick={() => openModal('creation_cat')} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg shadow-lg flex items-center gap-2 transform hover:scale-105 cursor-pointer"><Plus size={20} /> Add Category</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {creations.map(cat => (
                        <div key={cat.id} onClick={() => setViewingCreationId(cat.id)} className="group cursor-pointer bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-2xl transition-all border border-gray-100 dark:border-gray-700 relative overflow-hidden">
                            <div className="h-40 overflow-hidden relative">
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                                <img src={cat.image} alt={cat.title} className="w-full h-full object-cover transform group-hover:scale-105 transition duration-700" />
                                <h3 className="absolute bottom-4 left-4 z-20 text-white font-bold text-xl">{cat.title}</h3>
                            </div>
                            <div className="p-5 flex justify-between items-center">
                                <span className="text-gray-500 text-sm">{cat.items.length} Items</span>
                                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                                    <button onClick={() => openModal('creation_cat', cat)} className="text-gray-400 hover:text-blue-500 cursor-pointer"><Edit3 size={18} /></button>
                                    <button onClick={() => handleDelete('delete_creation_cat', cat.id)} className="text-gray-400 hover:text-red-500 cursor-pointer"><Trash2 size={18} /></button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    // 4. Edit Site Tab
    const renderEditSite = () => (
        <div className="space-y-12 animate-fadeIn">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Edit Site Content</h2>
            </div>

            {/* Banners Section */}
            <section>
                <div className="flex justify-between items-center mb-6 border-b dark:border-gray-700 pb-4">
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 flex items-center gap-2"><ImageIcon size={24} /> Home Banners</h3>
                    <button onClick={() => openModal('banner')} className="text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium cursor-pointer"><Plus size={16} /> Add Banner</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {banners.map(banner => (
                        <div key={banner.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden group">
                            <div className="h-40 relative overflow-hidden">
                                <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button onClick={() => openModal('banner', banner)} className="p-2 bg-white text-blue-600 rounded-full cursor-pointer"><Edit3 size={16} /></button>
                                    <button onClick={() => handleDelete('delete_banner', banner.id)} className="p-2 bg-white text-red-600 rounded-full cursor-pointer"><Trash2 size={16} /></button>
                                </div>
                            </div>
                            <div className="p-4">
                                <h4 className="font-bold text-gray-800 dark:text-white truncate">{banner.title}</h4>
                                <p className="text-gray-500 text-xs mt-1 line-clamp-2">{banner.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Reviews Section */}
            <section>
                <div className="flex justify-between items-center mb-6 border-b dark:border-gray-700 pb-4">
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 flex items-center gap-2"><Star size={24} /> Client Reviews</h3>
                    <button onClick={() => openModal('review')} className="text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium cursor-pointer"><Plus size={16} /> Add Review</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {reviews.map(review => (
                        <div key={review.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 relative group">
                            <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => openModal('review', review)} className="text-blue-500 cursor-pointer"><Edit3 size={16} /></button>
                                <button onClick={() => handleDelete('delete_review', review.id)} className="text-red-500 cursor-pointer"><Trash2 size={16} /></button>
                            </div>
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">{review.name.charAt(0)}</div>
                                <div>
                                    <h4 className="font-bold text-sm dark:text-white">{review.name}</h4>
                                    <p className="text-xs text-gray-500">{review.role}</p>
                                </div>
                            </div>
                            <p className="text-gray-600 dark:text-gray-300 text-sm italic mb-3">"{review.text}"</p>
                            <div className="flex text-yellow-400">
                                {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < review.stars ? "currentColor" : "none"} className={i >= review.stars ? "text-gray-300" : ""} />)}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Portfolio Section */}
            <section>
                <div className="flex justify-between items-center mb-6 border-b dark:border-gray-700 pb-4">
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 flex items-center gap-2"><Globe size={24} /> Portfolio</h3>
                    <button onClick={() => openModal('portfolio')} className="text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium cursor-pointer"><Plus size={16} /> Add Item</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {portfolio.map(port => (
                        <div key={port.id} className="relative group rounded-lg overflow-hidden aspect-video bg-gray-100 dark:bg-gray-800">
                            <img src={port.src} alt={port.cat} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                                <span className="text-xs font-bold uppercase tracking-wider mb-2">{port.cat}</span>
                                <button onClick={() => handleDelete('delete_portfolio', port.id)} className="p-2 bg-red-600 rounded-full hover:bg-red-700 cursor-pointer"><Trash2 size={16} /></button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );

    // 5. Messages Tab
    const renderMessages = () => (
        <div className="space-y-6 animate-fadeIn">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Messages & Inquiries</h2>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        onClick={() => handleMessageClick(msg)}
                        className={`
                            group relative p-5 rounded-2xl transition-all duration-300 border border-transparent cursor-pointer flex gap-4 items-start
                            ${msg.read 
                                ? 'bg-gray-50/50 dark:bg-gray-800/30 opacity-75' // කියවූ මැසේජ් (Faded)
                                : 'bg-white dark:bg-gray-800 shadow-sm hover:shadow-lg border-l-4 border-l-blue-500 hover:-translate-y-1' // නොකියවූ (Active & Pop)
                            }
                        `}
                    >
                        {/* 1. Icon Section */}
                        <div className={`
                            shrink-0 p-3 rounded-full 
                            ${msg.read ? 'bg-gray-200 text-gray-400' : 'bg-blue-50 text-blue-600'}
                        `}>
                            <MessageSquare size={24} />
                        </div>

                        {/* 2. Content Section */}
                        <div className="flex-1 min-w-0">
                            {/* Top Row: Name & Date */}
                            <div className="flex justify-between items-start mb-1">
                                <div>
                                    <h4 className={`text-base font-bold truncate ${msg.read ? 'text-gray-600 dark:text-gray-400' : 'text-gray-900 dark:text-white'}`}>
                                        {msg.name}
                                    </h4>
                                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                                        <Phone size={12} /> {msg.contact}
                                    </div>
                                </div>

                                {/* Date & Time (Right Aligned) */}
                                <div className="text-right text-[10px] font-semibold text-gray-400 uppercase tracking-wide leading-tight min-w-fit ml-2">
                                    <span className="block">{msg.date}</span>
                                    <span className="block">{msg.time}</span>
                                </div>
                            </div>

                            {/* Message Body (Truncated to 2 lines) */}
                            <p className={`text-sm mt-2 line-clamp-2 leading-relaxed ${msg.read ? 'text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>
                                {msg.message}
                            </p>
                        </div>

                        {/* 3. Delete Button (Smart Hover) */}
                        {/* Desktop: Hover කළාම පේනවා | Mobile: හැමවෙලේම පේනවා */}
                        <button 
                            onClick={(e) => {
                                e.stopPropagation(); 
                                handleDelete('delete_message', msg.id);
                            }} 
                            className="
                                absolute bottom-4 right-4 md:static md:self-center
                                p-2 text-gray-400 rounded-full transition-all
                                hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30
                                opacity-100 md:opacity-0 md:group-hover:opacity-100 md:translate-x-2 md:group-hover:translate-x-0
                            "
                            title="Delete Message"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                ))}
                </div>
            </div>
        </div>
    );

    return (
        <>
        <SEOHeader title="🟡Admin Panel🟡"/>
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 font-sans text-gray-800 dark:text-gray-200 overflow-hidden">

            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out shadow-2xl ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0`}>
                <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">AdminPanel</h1>
                    <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-400 hover:text-white cursor-pointer"><X size={24} /></button>
                </div>
                <nav className="p-4 space-y-2">
                    <div>
                    {[
                        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                        { id: 'orders', label: 'Orders', icon: ShoppingCart, count: newOrdersCount },
                        { id: 'creations', label: 'Creations', icon: Palette },
                        { id: 'edit', label: 'Edit Site', icon: Globe },
                        { id: 'messages', label: 'Messages', icon: MessageSquare, count: newMessagesCount },
                    ].map((item) => (
                        <button 
                            key={item.id} 
                            onClick={() => handleTabSwitch(item.id)} 
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer ${activeTab === item.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                        >
                            <div className="flex items-center space-x-3">
                                <item.icon size={20} /> 
                                <span className="font-medium">{item.label}</span>
                            </div>
                            {item.count > 0 && (
                                <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm animate-pulse">
                                    {item.count}
                                </span>
                            )}
                        </button>
                    ))}
                    </div>
                    <a 
                        href="/admin/changepw" 
                        className="w-full flex items-center space-x-3 px-4 py-3 cursor-pointer text-blue-400 hover:underline text-sm"
                        >
                        <Lock size={14} /> 
                        <span className="font-medium">Change Password</span>
                    </a>
                </nav>
                
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
                <header className="h-16 bg-white dark:bg-gray-800 shadow-sm flex items-center justify-between px-6 z-40">
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-lg hover:bg-gray-100 md:hidden cursor-pointer"><Menu size={24} /></button>
                    <div className="flex items-center space-x-4 ml-auto"><div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">A</div><span className="text-sm font-medium">Admin User</span></div>
                </header>
                <main className="flex-1 overflow-y-auto p-6 md:p-8 relative">
                    {activeTab === 'dashboard' && renderDashboard()}
                    {activeTab === 'orders' && renderOrders()}
                    {activeTab === 'creations' && renderCreations()}
                    {activeTab === 'edit' && renderEditSite()}
                    {activeTab === 'messages' && renderMessages()}
                </main>
            </div>

            {/* --- CONFIRMATION MODAL --- */}
            {confirmAction && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full shadow-2xl">
                        <h3 className="text-xl font-bold mb-3 text-gray-800 dark:text-white">Are you sure?</h3>
                        <p className="text-gray-500 mb-6">Do you really want to proceed with this action?</p>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setConfirmAction(null)} className="px-5 py-2 rounded-lg text-gray-600 hover:bg-gray-100 cursor-pointer">Cancel</button>
                            <button onClick={executeConfirmAction} className="px-5 py-2 rounded-lg text-white bg-red-500 hover:bg-red-600 shadow-lg cursor-pointer">Confirm</button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- ORDER DETAILS MODAL --- */}
            {selectedOrder && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white"><h3 className="text-2xl font-bold">Order Details</h3><p className="text-blue-100 text-sm">ID: #{selectedOrder.id}</p></div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4"><div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg"><span className="text-xs text-gray-400">Category</span><p className="font-semibold dark:text-white">{selectedOrder.category}</p></div><div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg"><span className="text-xs text-gray-400">Creation</span><p className="font-semibold dark:text-white">{selectedOrder.itemTitle}</p></div></div>
                            <p className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl text-gray-700 dark:text-gray-300 italic">"{selectedOrder.notes}"</p>
                            <p className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl text-gray-700 dark:text-gray-300 italic">Contact : {selectedOrder.contact}</p>
                        </div>
                        <div className="p-4 text-right"><button onClick={() => setSelectedOrder(null)} className="px-6 py-2 bg-gray-800 text-white rounded-lg cursor-pointer">Close</button></div>
                    </div>
                </div>
            )}

            {/* --- MESSAGE DETAILS MODAL --- */}
            {selectedMessage && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
                        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white">
                            <h3 className="text-2xl font-bold">{selectedMessage.name}</h3>
                            <div className="flex gap-4 mt-2 text-sm text-purple-100"><span className="flex items-center gap-1"><Phone size={14} /> {selectedMessage.contact}</span></div>
                        </div>
                        <div className="p-8">
                            <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">{selectedMessage.message}</p>
                            <div className="mt-6 pt-6 border-t dark:border-gray-700 text-sm text-gray-400 flex justify-between">
                                <span>Received on {selectedMessage.date} at {selectedMessage.time}</span>
                                <span className="text-green-500 font-medium flex items-center gap-1"><CheckCircle size={14} /> Marked as Read</span>
                            </div>
                        </div>
                        <div className="p-4 bg-gray-50 dark:bg-gray-900 text-right flex justify-end gap-3">
                            <button 
                                onClick={() => handleDelete('delete_message', selectedMessage.id)} 
                                className="px-6 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg cursor-pointer"
                            >
                                Delete
                            </button>
                            <button 
                                onClick={() => setSelectedMessage(null)} 
                                className="px-6 py-2 bg-gray-800 text-white rounded-lg cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- UNIFIED EDITOR MODAL --- */}
            {modalType && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full shadow-2xl">
                        <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-white">
                            {editingItem ? 'Edit Item' : 'Add New Item'}
                        </h3>
                        <div className="space-y-4">
                            {/* Common Image Field (Except Review) */}
                            {modalType !== 'review' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">{modalType === 'portfolio' ? 'Image Source (src)' : 'Image URL'}</label>
                                    <input type="text" value={modalType === 'portfolio' ? formData.src : formData.image} onChange={(e) => setFormData({ ...formData, [modalType === 'portfolio' ? 'src' : 'image']: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none" />
                                </div>
                            )}

                            {/* Banner Fields */}
                            {modalType === 'banner' && (
                                <>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Title</label><input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none" /></div>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Description</label><textarea value={formData.desc} onChange={(e) => setFormData({ ...formData, desc: e.target.value })} rows="3" className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none"></textarea></div>
                                </>
                            )}

                            {/* Review Fields */}
                            {modalType === 'review' && (
                                <>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Client Name</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none" /></div>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Role/Company</label><input type="text" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none" /></div>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Review Text</label><textarea value={formData.text} onChange={(e) => setFormData({ ...formData, text: e.target.value })} rows="3" className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none"></textarea></div>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Stars (1-5)</label><input type="number" min="1" max="5" value={formData.stars} onChange={(e) => setFormData({ ...formData, stars: parseInt(e.target.value) })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none" /></div>
                                </>
                            )}

                            {/* Portfolio Fields */}
                            {modalType === 'portfolio' && (
                                <div><label className="block text-sm font-medium text-gray-500 mb-1">Category</label><input type="text" value={formData.cat} onChange={(e) => setFormData({ ...formData, cat: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none" /></div>
                            )}

                            {/* Creation Fields */}
                            {(modalType === 'creation_cat' || modalType === 'creation_item') && (
                                <>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Title</label><input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none" /></div>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Description</label><textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows="3" className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none"></textarea></div>
                                    {modalType === 'creation_item' && <div><label className="block text-sm font-medium text-gray-500 mb-1">Price (Optional)</label><input type="text" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none" /></div>}
                                </>
                            )}
                        </div>
                        <div className="mt-8 flex justify-end gap-3">
                            <button onClick={closeModal} className="px-5 py-2 rounded-lg text-gray-600 hover:bg-gray-100 cursor-pointer">Cancel</button>
                            <button onClick={handleSave} className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-lg cursor-pointer">Save Changes</button>
                        </div>
                    </div>
                </div>
            )}

        </div>
        </>
    );
}