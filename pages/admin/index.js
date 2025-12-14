import React, { useState, useEffect, useRef } from 'react';
import { db } from '@/lib/firebaseClient'; // Firebase Client import
import { ref, onValue, push, update, remove, set } from 'firebase/database';
import {
    LayoutDashboard, ShoppingCart, Palette, Menu, X, Trash2, CheckCircle, Eye,
    Plus, Edit3, Server, Users, Activity, ArrowLeft, MessageSquare, Globe, Sparkles,
    Image as ImageIcon, Star, Phone, Lock, Wifi, WifiOff, Bell, Monitor, Snowflake, Flame, Shield, Key,
    ArrowUp, ArrowDown ,ExternalLink, Save, MousePointerClick, Type // Added Reorder Icons
} from 'lucide-react';
import SEOHeader from '@/components/SEOHeader';

// --- Sound Effect (Optional) ---
const playNotificationSound = () => {
    try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        audio.play().catch(e => console.log("Audio play failed interaction required"));
    } catch (e) {}
};

const bgOptions = [
    { id: 'bg1', label: 'Cyber Traffic 🚗' },
    { id: 'bg2', label: 'Fire / Ember 🔥' },
    { id: 'bg3', label: 'Galaxy Stars 🌌' },
    { id: 'bg4', label: 'Neon Waves 🌊' },
    { id: 'bg5', label: 'Matrix Rain 💻' },
    { id: 'bg6', label: 'Geometric Shapes 🔶' },
    { id: 'bg7', label: 'Digital Rain 🌧️' },
    { id: 'bg8', label: 'Wandering Trails 💫' },
    { id: 'bg9', label: '3D Text Particles 🧊' },
    { id: 'bg10', label: 'Warp Speed 🚀' },
    { id: 'bg11', label: 'Neon Flow Field 🌀' },
];

const effectOptions = [
    { id: 'ef1', label: 'Realistic Snow ☃️' },
    { id: 'ef2', label: 'Christmas Theme 🎄' },
    { id: 'ef3', label: 'Snow (Emoji) ❄️' },
    { id: 'ef4', label: 'Hearts / Love 💖' },
    { id: 'ef5', label: 'Celebration 🎉' },
    { id: 'ef6', label: 'Fireworks 🎆' },
    { id: 'ef7', label: 'Vesak Lanterns 🏮' },
    { id: 'ef8', label: 'Light Snow 🌨️' },
];

export default function SmartAdminPanel() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isOnline, setIsOnline] = useState(true);

    // --- Data States ---
    const [orders, setOrders] = useState([]);
    const [requests, setRequests] = useState([]);
    const [completedOrders, setCompletedOrders] = useState([]);
    const [creations, setCreations] = useState([]);
    const [banners, setBanners] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [portfolio, setPortfolio] = useState([]);
    const [messages, setMessages] = useState([]);
    const [visits, setVisits] = useState(0);
    // --- NEW: Popup State ---
    const [popupData, setPopupData] = useState({ visible: false, link: '', actionUrl: '', btnText: '' });

    // --- Notification State ---
    const [notification, setNotification] = useState(null);

    // --- UI States ---
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [confirmAction, setConfirmAction] = useState(null);
    const [viewingCreationId, setViewingCreationId] = useState(null);
    const [modalType, setModalType] = useState(null);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({});

    //bg and effect
    const [siteSettings, setSiteSettings] = useState({
        bgEnabled: false, bgType: 'fire',
        effectEnabled: false, effectType: 'snow'
    });

    useEffect(() => {
        const settingsRef = ref(db, 'siteSettings');
        onValue(settingsRef, (snap) => {
            if(snap.val()) setSiteSettings(snap.val());
        });
    }, []);

    const updateSettings = async (key, value) => {
        const newSettings = { ...siteSettings, [key]: value };
        setSiteSettings(newSettings);
        await update(ref(db, 'siteSettings'), newSettings);
    };

    // --- Password Change States ---
    const [pwData, setPwData] = useState({ newPw: '', confirmPw: '' });
    const [pwMessage, setPwMessage] = useState({ type: '', text: '' });
    const [isPwLoading, setIsPwLoading] = useState(false);

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        setIsPwLoading(true);
        setPwMessage({ type: '', text: '' });

        if (pwData.newPw !== pwData.confirmPw) {
            setPwMessage({ type: 'error', text: 'Passwords do not match!' });
            setIsPwLoading(false);
            return;
        }

        if (pwData.newPw.length < 4) {
            setPwMessage({ type: 'error', text: 'Password is too short (min 4 chars).' });
            setIsPwLoading(false);
            return;
        }

        try {
            await update(ref(db, 'admin'), { pw: pwData.newPw });
            setPwMessage({ type: 'success', text: 'Password Updated Successfully!' });
            setPwData({ newPw: '', confirmPw: '' });
            setNotification({ type: 'msg', text: 'Security Credentials Updated' });
        } catch (error) {
            console.error(error);
            setPwMessage({ type: 'error', text: 'Update Failed. Check Connection.' });
        } finally {
            setIsPwLoading(false);
        }
    };

    const isFirstLoad = useRef({ orders: true, messages: true, reviews: true });

    // --- 1. Connection Status Listener ---
    useEffect(() => {
        const connectedRef = ref(db, '.info/connected');
        const unsubscribe = onValue(connectedRef, (snap) => {
            setIsOnline(snap.val() === true);
        });
        return () => unsubscribe();
    }, []);

    // --- 2. Live Data Listeners (Firebase) ---
    useEffect(() => {
        // --- Fetch Orders ---
        const ordersRef = ref(db, 'orders');
        const unsubOrders = onValue(ordersRef, (snapshot) => {
            const data = snapshot.val();
            const loadedOrders = data ? Object.entries(data).map(([id, val]) => ({ id, ...val })) : [];
            
            // 1. Requests (Database status: 'pending' or undefined) - අලුත් ඉල්ලීම්
            const reqList = loadedOrders.filter(o => !o.status || o.status === 'pending');
            
            // 2. Active/Paid Orders (Database status: 'processing') - සල්ලි ගෙවලා හදන්න ගත්ත ඒවා
            const activeList = loadedOrders.filter(o => o.status === 'processing');

            // 3. Completed Orders (Database status: 'completed') - ඉවර කරපු ඒවා
            const completedList = loadedOrders.filter(o => o.status === 'completed');

            // Notification Logic (Only for new requests)
            if (!isFirstLoad.current.orders && reqList.length > requests.length) {
                setNotification({ type: 'order', text: '🔥 New Order Request Received!' });
                playNotificationSound();
            }
            
            setRequests(reqList);
            setOrders(activeList);
            setCompletedOrders(completedList);
            isFirstLoad.current.orders = false;
        });

        // --- Fetch Messages ---
        const msgRef = ref(db, 'msg');
        const unsubMsg = onValue(msgRef, (snapshot) => {
            const data = snapshot.val();
            const loadedMsgs = data ? Object.entries(data).map(([id, val]) => ({ id, ...val })) : [];
            
            if (!isFirstLoad.current.messages && loadedMsgs.length > messages.length) {
                setNotification({ type: 'msg', text: '📩 New Message in Inbox' });
                playNotificationSound();
            }

            setMessages(loadedMsgs.reverse());
            isFirstLoad.current.messages = false;
        });

        // --- Fetch Reviews (Sorted by OrderIndex) ---
        const reviewRef = ref(db, 'review');
        const unsubReview = onValue(reviewRef, (snapshot) => {
            const data = snapshot.val();
            const loadedReviews = data ? Object.entries(data).map(([id, val]) => ({ id, ...val })) : [];
            
            // SORTING Logic
            loadedReviews.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

            if (!isFirstLoad.current.reviews && loadedReviews.length > reviews.length) {
                setNotification({ type: 'review', text: '⭐ New Client Review' });
            }

            setReviews(loadedReviews);
            isFirstLoad.current.reviews = false;
        });

        // --- Fetch Banners (Sorted) ---
        const bannerRef = ref(db, 'banner');
        const unsubBanner = onValue(bannerRef, (snap) => {
            const data = snap.val();
            let loaded = data ? Object.entries(data).map(([id, val]) => ({ id, ...val })) : [];
            // SORTING Logic
            loaded.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
            setBanners(loaded);
        });

        // --- Fetch Portfolio (Sorted) ---
        const portRef = ref(db, 'portfolio');
        const unsubPort = onValue(portRef, (snap) => {
            const data = snap.val();
            let loaded = data ? Object.entries(data).map(([id, val]) => ({ id, ...val })) : [];
            // SORTING Logic
            loaded.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
            setPortfolio(loaded);
        });

        // --- Fetch Creations Categories (Sorted + Nested Sort) ---
        const catRef = ref(db, 'cat');
        const unsubCat = onValue(catRef, (snap) => {
            const data = snap.val();
            const loadedCats = data ? Object.entries(data).map(([id, val]) => ({ 
                id, 
                ...val, 
                items: val.items ? (Array.isArray(val.items) ? val.items : Object.values(val.items)) : []
            })) : [];
            
            // 1. Sort Categories
            loadedCats.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

            // 2. Sort Items Inside Categories
            loadedCats.forEach(cat => {
                if(cat.items && cat.items.length > 0){
                    cat.items.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
                }
            });

            setCreations(loadedCats);
        });

        const visitRef = ref(db, 'visits/count');
        const unsubVisit = onValue(visitRef, (snap) => {
            setVisits(snap.val() || 0);
        });

        const popupRef = ref(db, 'popup');
        const unsubPopup = onValue(popupRef, (snap) => {
            if (snap.val()) {
                setPopupData(snap.val());
            }
        });
        return () => {
            unsubOrders(); unsubMsg(); unsubReview(); unsubBanner(); unsubPort(); unsubCat(); unsubVisit(); unsubPopup();
        };
    }, []);

    // --- Auto Hide Notification ---
    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => setNotification(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    // --- REORDER LOGIC ---
    const handleReorder = async (direction, index, items, dbPath, isNestedItem = false, parentId = null) => {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === items.length - 1) return;

        const indexA = index;
        const indexB = direction === 'up' ? index - 1 : index + 1;

        const itemA = items[indexA];
        const itemB = items[indexB];

        // Default to array index if orderIndex is missing
        const newOrderA = itemB.orderIndex !== undefined ? itemB.orderIndex : indexB;
        const newOrderB = itemA.orderIndex !== undefined ? itemA.orderIndex : indexA;

        try {
            if (isNestedItem && parentId) {
                // For creation items (Array based)
                const newItems = [...items];
                // Swap in array
                [newItems[indexA], newItems[indexB]] = [newItems[indexB], newItems[indexA]];
                
                // Re-index all to be safe and clean
                const indexedItems = newItems.map((item, idx) => ({ ...item, orderIndex: idx }));
                
                await update(ref(db, `cat/${parentId}`), { items: indexedItems });

            } else {
                // For main collections
                const updates = {};
                updates[`/${dbPath}/${itemA.id}/orderIndex`] = newOrderA;
                updates[`/${dbPath}/${itemB.id}/orderIndex`] = newOrderB;
                await update(ref(db), updates);
            }
        } catch (error) {
            console.error("Reorder failed:", error);
            alert("Reorder failed: " + error.message);
        }
    };


    // --- CRUD Handlers ---
    const handleDelete = (type, id) => setConfirmAction({ type, id });

    const executeConfirmAction = async () => {
        if (!confirmAction) return;
        const { type, id } = confirmAction;

        try {
            if (type === 'delete_order' || type === 'delete_completed_order' || type === 'delete_request') {
                await remove(ref(db, `orders/${id}`));
                setSelectedOrder(null);
            
            } else if (type === 'approve_order') { 
                // Requests -> Active List (Paid) එකට දාන තැන (New Status: processing)
                await update(ref(db, `orders/${id}`), { 
                    status: 'processing',
                    paidAt: Date.now() 
                });
                setNotification({ type: 'msg', text: 'Order Moved to Active List! ✅' });
                setSelectedOrder(null);

            }else if (type === 'complete_order') {
                await update(ref(db, `orders/${id}`), { 
                    status: 'completed',
                    completedAt: Date.now()
                });
                setNotification({ type: 'msg', text: 'Order Completed! 🎉' });
                setSelectedOrder(null);

            // --- OTHER DELETIONS (Messages, Banners, etc.) ---
            } else if (type === 'delete_message') {
                await remove(ref(db, `msg/${id}`));
                setSelectedMessage(null);
            } else if (type === 'delete_banner') {
                await remove(ref(db, `banner/${id}`));
            } else if (type === 'delete_review') {
                await remove(ref(db, `review/${id}`));
            } else if (type === 'delete_portfolio') {
                await remove(ref(db, `portfolio/${id}`));
            } else if (type === 'delete_creation_cat') {
                await remove(ref(db, `cat/${id}`));
            } else if (type === 'delete_creation_item') {
                const cat = creations.find(c => c.id === viewingCreationId);
                if (cat) {
                    const updatedItems = cat.items.filter(i => i.id !== id);
                    await update(ref(db, `cat/${viewingCreationId}`), { items: updatedItems });
                }
            }
        } catch (error) {
            console.error("Action failed:", error);
            alert("Action Failed: " + error.message);
        }
        setConfirmAction(null);
    };

    const handleMessageRead = async (msg) => {
        if (!msg.read) {
            await update(ref(db, `msg/${msg.id}`), { read: true });
        }
        setSelectedMessage(msg);
    };

    // --- Modal Save Handler (Updated for OrderIndex) ---
    const handleSave = async () => {
        const id = editingItem ? editingItem.id : Date.now().toString();
        const data = { ...formData, id };
        const isNew = !editingItem;

        try {
            if (modalType === 'banner') {
                if(isNew) data.orderIndex = banners.length;
                await update(ref(db, `banner/${id}`), data);

            } else if (modalType === 'review') {
                if(isNew) data.orderIndex = reviews.length;
                await update(ref(db, `review/${id}`), data);

            } else if (modalType === 'portfolio') {
                if(isNew) data.orderIndex = portfolio.length;
                await update(ref(db, `portfolio/${id}`), data);

            } else if (modalType === 'creation_cat') {
                 if(isNew) {
                     data.items = [];
                     data.orderIndex = creations.length;
                 }
                 await update(ref(db, `cat/${id}`), data);

            } else if (modalType === 'creation_item') {
                const cat = creations.find(c => c.id === viewingCreationId);
                if (cat) {
                    let updatedItems = cat.items ? [...cat.items] : [];
                    if (isNew) {
                        data.orderIndex = updatedItems.length;
                        updatedItems.push(data);
                    } else {
                        updatedItems = updatedItems.map(i => i.id === id ? data : i);
                    }
                    await update(ref(db, `cat/${viewingCreationId}`), { items: updatedItems });
                }
            }
            closeModal();
        } catch (error) {
            console.error("Save failed:", error);
            alert("Save failed");
        }
    };

    const openModal = (type, item = null) => {
        setModalType(type);
        setEditingItem(item);
        if (item) {
            setFormData({ ...item });
        } else {
            // Default Empty States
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

    // --- Stats Calculation ---
    const unreadMessagesCount = messages.filter(m => !m.read).length;
    const pendingOrdersCount = orders.length;


    const [notifSettings, setNotifSettings] = useState({ on: false, nb: '' });
    const [originalSettings, setOriginalSettings] = useState({ on: false, nb: '' }); // ✅ මුල් දත්ත තියාගන්න
    const [isNotifSaving, setIsNotifSaving] = useState(false);

    // --- Fetch Notification Settings ---
    useEffect(() => {
        const notifRef = ref(db, 'notification/whatsapp');
        const unsubNotif = onValue(notifRef, (snap) => {
            if (snap.val()) {
                setNotifSettings(snap.val());
                setOriginalSettings(snap.val()); // ✅ DB එකෙන් එන දත්ත මුල් පිටපත ලෙසත් තියාගන්නවා
            } else {
                const def = { on: false, nb: '' };
                setNotifSettings(def);
                setOriginalSettings(def);
            }
        });
        return () => unsubNotif();
    }, []);

    // ✅ වෙනස්කම් කරලා Save කරලා නැද්ද කියලා බලන විචල්‍යය
    const hasUnsavedChanges = JSON.stringify(notifSettings) !== JSON.stringify(originalSettings);

    // --- Save Handler ---
    const handleSaveNotif = async () => {
        setIsNotifSaving(true);
        try {
            await update(ref(db, 'notification/whatsapp'), notifSettings);
            setNotification({ type: 'msg', text: 'WhatsApp Settings Saved!' });
            setOriginalSettings(notifSettings); // ✅ Save කළාට පස්සේ Original එකත් Update කරනවා
        } catch (error) {
            console.error(error);
            alert("Failed to save settings");
        } finally {
            setIsNotifSaving(false);
        }
    };

    // ✅ Toggle එක ඔබපු ගමන්ම Save වෙන්න (Auto-Save Function)
    const handleToggle = async () => {
        const newState = { ...notifSettings, on: !notifSettings.on };
        setNotifSettings(newState);
        
        // කෙලින්ම Database update කරනවා (Button ඔබන්න ඕන නෑ)
        try {
            await update(ref(db, 'notification/whatsapp'), newState);
            setNotification({ type: 'msg', text: newState.on ? 'Notifications Enabled ✅' : 'Notifications Disabled 🔕' });
        } catch (error) {
            console.error(error);
        }
    };
    // --- NEW: Popup Update Function ---
    const updatePopup = async (key, value) => {
        try {
            // Update Local State Immediately
            const newPopupData = { ...popupData, [key]: value };
            setPopupData(newPopupData);

            // Update Database
            await update(ref(db, 'popup'), newPopupData);
            
            if(key === 'visible') {
                setNotification({ type: 'msg', text: value ? 'Popup Enabled ✅' : 'Popup Disabled 🔕' });
            } else if (key === 'link') {
                setNotification({ type: 'msg', text: 'Popup Image Link Saved! 💾' });
            } else if (key === 'actionUrl') {
                setNotification({ type: 'msg', text: 'Redirect URL Saved! 🔗' });
            }else if (key === 'btnText') {
                setNotification({ type: 'msg', text: 'Button Text Updated! 🔤' });
            }
        } catch (error) {
            console.error("Popup update error:", error);
            alert("Failed to update popup settings");
        }
    };
    // --- RENDERERS ---

    const renderDashboard = () => (
        <div className="space-y-6 animate-fadeIn">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                
                {/* Visits Card */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border-l-4 border-blue-500">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">Today Visits</p>
                            <h3 className="text-3xl font-bold dark:text-white">{visits}</h3>
                        </div>
                        <div className="p-3 bg-blue-100 rounded-full text-blue-600"><Globe size={24} /></div>
                    </div>
                </div>

                {/* Pending Orders Card */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border-l-4 border-orange-500">
                    <div className="flex justify-between items-center">
                        <div><p className="text-gray-500 dark:text-gray-400 text-sm">Pending Orders</p><h3 className="text-3xl font-bold text-orange-600">{pendingOrdersCount}</h3></div>
                        <div className="p-3 bg-orange-100 rounded-full text-orange-600 relative">
                            <ShoppingCart size={24} />
                            {pendingOrdersCount > 0 && <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>}
                        </div>
                    </div>
                </div>

                {/* Completed Orders */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border-l-4 border-green-500">
                    <div className="flex justify-between items-center">
                        <div><p className="text-gray-500 dark:text-gray-400 text-sm">Completed Orders</p><h3 className="text-3xl font-bold text-green-600">{completedOrders.length}</h3></div>
                        <div className="p-3 bg-green-100 rounded-full text-green-600"><CheckCircle size={24} /></div>
                    </div>
                </div>

                {/* Unread Messages */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border-l-4 border-purple-500">
                    <div className="flex justify-between items-center">
                        <div><p className="text-gray-500 dark:text-gray-400 text-sm">Unread Messages</p><h3 className="text-3xl font-bold text-purple-600">{unreadMessagesCount}</h3></div>
                        <div className="p-3 bg-purple-100 rounded-full text-purple-600 relative">
                            <MessageSquare size={24} />
                            {unreadMessagesCount > 0 && <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>}
                        </div>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-2 text-[10px] sm:text-xs font-medium text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-900/20 px-3 py-1 rounded-full w-fit mt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                Page reload counts as new visits.
            </div>
        </div>
    );

    const renderOrders = () => {
        // Date formatting helper
        const formatDate = (timestamp) => {
            if (!timestamp) return '-';
            return new Date(timestamp).toLocaleDateString() + ' ' + new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        };

        return (
            <div className="space-y-8 animate-fadeIn">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Order Management</h2>

                {/* 1. NEW ORDER REQUESTS (Pending) */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-orange-200 dark:border-orange-900 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-orange-50 dark:bg-orange-900/20">
                        <h3 className="text-xl font-semibold text-orange-600 flex items-center gap-2">
                            {requests.length > 0 && <div className="w-2 h-2 rounded-full bg-orange-500 animate-ping"></div>}
                            New Requests ({requests.length})
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm uppercase">
                                <tr><th className="p-4">Item</th><th className="p-4">Customer</th><th className="p-4">Request Date</th><th className="p-4 text-center">Actions</th></tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {requests.map((order) => (
                                    <tr key={order.id} className="hover:bg-orange-50/50 dark:hover:bg-gray-700/50 transition-colors">
                                        <td className="p-4">
                                            <p className="font-bold text-gray-800 dark:text-white">{order.itemTitle}</p>
                                            <span className="text-[10px] bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded text-gray-600 dark:text-gray-300">{order.category}</span>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm font-medium dark:text-gray-200">{order.contact}</p>
                                        </td>
                                        <td className="p-4 text-xs text-gray-500">
                                            {formatDate(order.createdAt)}
                                        </td>
                                        <td className="p-4 flex justify-center gap-2">
                                            <button onClick={() => setSelectedOrder(order)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-full" title="View"><Eye size={18} /></button>
                                            <button onClick={() => handleDelete('approve_order', order.id)} className="px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 shadow-md flex items-center gap-1">
                                                Select <ArrowDown size={14} />
                                            </button>
                                            <button onClick={() => handleDelete('delete_request', order.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-full" title="Delete"><Trash2 size={18} /></button>
                                        </td>
                                    </tr>
                                ))}
                                {requests.length === 0 && <tr><td colSpan="4" className="p-8 text-center text-gray-400">No new requests.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* 2. ACTIVE PAID ORDERS (Processing) */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-blue-200 dark:border-blue-900 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/20">
                        <h3 className="text-xl font-semibold text-blue-600 flex items-center gap-2">
                            <Activity size={20} /> Active Paid List ({orders.length})
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm uppercase">
                                <tr>
                                    <th className="p-4">Item</th>
                                    <th className="p-4">Customer</th>
                                    <th className="p-4">Paid Date</th>
                                    <th className="p-4 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {orders.map((order) => (
                                    <tr key={order.id} className="hover:bg-blue-50/50 dark:hover:bg-gray-700/50 transition-colors">
                                        <td className="p-4">
                                            <p className="font-bold text-gray-800 dark:text-white">{order.itemTitle}</p>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm dark:text-gray-200">{order.contact}</p>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded w-fit mb-1">Processing</span>
                                                <span className="text-xs text-gray-500 font-mono">
                                                    {order.paidAt ? formatDate(order.paidAt) : 'Manual Add'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-4 flex justify-center gap-3">
                                            <button onClick={() => setSelectedOrder(order)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-full"><Eye size={20} /></button>
                                            <button onClick={() => handleDelete('complete_order', order.id)} className="p-2 text-green-500 hover:bg-green-50 rounded-full" title="Mark as Completed"><CheckCircle size={20} /></button>
                                            <button onClick={() => handleDelete('delete_order', order.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-full"><Trash2 size={20} /></button>
                                        </td>
                                    </tr>
                                ))}
                                {orders.length === 0 && <tr><td colSpan="4" className="p-8 text-center text-gray-400">No active orders.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* 3. COMPLETED HISTORY */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 opacity-90">
                    <h3 className="text-xl font-semibold text-green-600 mb-4">Completed History</h3>
                    {completedOrders.length > 0 ? (
                        <div className="grid gap-3 max-h-[500px] overflow-y-auto pr-2">
                            {completedOrders.map(o => (
                                <div key={o.id} className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-900/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                    
                                    {/* Order Info */}
                                    <div className="flex-1">
                                        <h4 className="dark:text-gray-200 font-bold">{o.itemTitle}</h4>
                                        <p className="text-sm text-gray-500">{o.contact}</p>
                                    </div>

                                    {/* Dates Grid */}
                                    <div className="flex gap-4 text-[10px] sm:text-xs text-gray-500 bg-white dark:bg-gray-800 p-2 rounded-lg border dark:border-gray-700">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-gray-400 uppercase">Requested</span>
                                            <span className="font-mono">{formatDate(o.createdAt)}</span>
                                        </div>
                                        <div className="w-px bg-gray-200 dark:bg-gray-600"></div>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-blue-500 uppercase">Paid</span>
                                            <span className="font-mono">{formatDate(o.paidAt)}</span>
                                        </div>
                                        <div className="w-px bg-gray-200 dark:bg-gray-600"></div>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-green-500 uppercase">Completed</span>
                                            <span className="font-mono">{formatDate(o.completedAt)}</span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <button onClick={() => handleDelete('delete_completed_order', o.id)} className="text-gray-400 hover:text-red-500 p-2"><Trash2 size={18} /></button>
                                </div>
                            ))}
                        </div>
                    ) : <p className="text-gray-400 text-sm">No completed orders.</p>}
                </div>
            </div>
        );
    };
    const renderMessages = () => (
        <div className="space-y-6 animate-fadeIn">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Inbox ({unreadMessagesCount} New)</h2>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {messages.map((msg) => (
                    <div key={msg.id} onClick={() => handleMessageRead(msg)} className={`group p-5 cursor-pointer flex gap-4 items-start ${msg.read ? 'bg-gray-50/50 dark:bg-gray-800/30 opacity-75' : 'bg-white dark:bg-gray-800 border-l-4 border-blue-500'}`}>
                        <div className={`shrink-0 p-3 rounded-full ${msg.read ? 'bg-gray-200 text-gray-400' : 'bg-blue-50 text-blue-600'}`}><MessageSquare size={24} /></div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                                <div>
                                    <h4 className={`text-base font-bold ${msg.read ? 'text-gray-600' : 'text-gray-900 dark:text-white'}`}>{msg.name}</h4>
                                    <div className="text-xs text-gray-500"><Phone size={12} className="inline mr-1"/>{msg.contact}</div>
                                </div>
                                <div className="text-right text-[10px] text-gray-400 font-mono">
                                    <span className="block">{msg.date}</span><span className="block">{msg.time}</span>
                                </div>
                            </div>
                            <p className={`text-sm mt-2 line-clamp-2 ${msg.read ? 'text-gray-500' : 'text-gray-800 dark:text-gray-200 font-medium'}`}>{msg.message}</p>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); handleDelete('delete_message', msg.id); }} className="text-gray-300 hover:text-red-500"><Trash2 size={18} /></button>
                    </div>
                ))}
                </div>
            </div>
        </div>
    );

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
                        {activeCreation.items && activeCreation.items.map((item, index) => (
                            <div key={item.id} className="group bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all border border-transparent hover:border-blue-200">
                                <div className="h-48 overflow-hidden relative">
                                    <img src={item.image} alt={item.title} className="w-full h-full object-cover transform group-hover:scale-110 transition duration-500" />
                                    
                                     {/* --- Nested Reorder Controls --- */}
                                     <div className="absolute top-2 left-2 flex gap-1 z-30">
                                        <button onClick={() => handleReorder('up', index, activeCreation.items, null, true, activeCreation.id)} className="p-1.5 bg-white/90 text-gray-700 rounded-full shadow hover:bg-blue-600 hover:text-white" disabled={index === 0}><ArrowUp size={14}/></button>
                                        <button onClick={() => handleReorder('down', index, activeCreation.items, null, true, activeCreation.id)} className="p-1.5 bg-white/90 text-gray-700 rounded-full shadow hover:bg-blue-600 hover:text-white" disabled={index === activeCreation.items.length - 1}><ArrowDown size={14}/></button>
                                    </div>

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
                    {creations.map((cat, index) => (
                        <div key={cat.id} onClick={() => setViewingCreationId(cat.id)} className="group cursor-pointer bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-2xl transition-all border border-gray-100 dark:border-gray-700 relative overflow-hidden">
                            <div className="h-40 overflow-hidden relative">
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                                <img src={cat.image} alt={cat.title} className="w-full h-full object-cover transform group-hover:scale-105 transition duration-700" />
                                
                                {/* --- Category Reorder Controls --- */}
                                <div onClick={(e) => e.stopPropagation()} className="absolute top-2 left-2 flex gap-1 z-30">
                                    <button onClick={() => handleReorder('up', index, creations, 'cat')} className="p-1.5 bg-black/40 text-white rounded-full hover:bg-blue-600 backdrop-blur-sm" disabled={index === 0}><ArrowUp size={14}/></button>
                                    <button onClick={() => handleReorder('down', index, creations, 'cat')} className="p-1.5 bg-black/40 text-white rounded-full hover:bg-blue-600 backdrop-blur-sm" disabled={index === creations.length - 1}><ArrowDown size={14}/></button>
                                </div>

                                <h3 className="absolute bottom-4 left-4 z-20 text-white font-bold text-xl">{cat.title}</h3>
                            </div>
                            <div className="p-5 flex justify-between items-center">
                                <span className="text-gray-500 text-sm">{cat.items ? cat.items.length : 0} Items</span>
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

    const renderEditSite = () => (
        <div className="space-y-12 animate-fadeIn">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Edit Site Content</h2>
            {/* --- NEW: Popup Management Section (Added to Top) --- */}
            <section className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-purple-100 dark:border-gray-700 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                 
                 <div className="flex flex-col md:flex-row justify-between items-start gap-6 relative z-10">
                    <div className="md:w-1/3">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                            <ExternalLink className="text-purple-500" /> Site Popup Ad
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Customize the promotional popup, including the image, button text, and destination link.
                        </p>
                        
                        {/* Visibility Toggle */}
                        <div className="flex items-center gap-3 mt-4 bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg w-fit border border-gray-100 dark:border-gray-700">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Status:</span>
                            <button 
                                onClick={() => updatePopup('visible', !popupData.visible)}
                                className={`w-12 h-6 rounded-full transition-all relative shadow-inner ${popupData.visible ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-md transition-all ${popupData.visible ? 'left-7' : 'left-1'}`} />
                            </button>
                            <span className={`text-xs font-bold ${popupData.visible ? 'text-green-600' : 'text-gray-400'}`}>{popupData.visible ? 'ACTIVE' : 'INACTIVE'}</span>
                        </div>
                    </div>

                    <div className="flex-1 w-full space-y-4 bg-gray-50 dark:bg-gray-900/50 p-5 rounded-xl border border-gray-100 dark:border-gray-700">
                        
                        {/* 1. Image Link Input */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 ml-1 flex items-center gap-1"><ImageIcon size={12}/> Popup Image URL</label>
                            <div className="flex gap-2">
                                <input 
                                    type="text" 
                                    value={popupData.link || ''}
                                    onChange={(e) => setPopupData({...popupData, link: e.target.value})}
                                    placeholder="https://image-url.com/popup.jpg"
                                    className="flex-1 px-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                                />
                                <button 
                                    onClick={() => updatePopup('link', popupData.link)}
                                    className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-all shadow-md active:scale-95"
                                >
                                    <Save size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* 2. Button Text Input - NEW */}
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 ml-1 flex items-center gap-1"><Type size={12}/> Button Text</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        value={popupData.btnText || ''}
                                        onChange={(e) => setPopupData({...popupData, btnText: e.target.value})}
                                        placeholder="Order Now"
                                        className="flex-1 px-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                    />
                                    <button 
                                        onClick={() => updatePopup('btnText', popupData.btnText)}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-all shadow-md active:scale-95"
                                    >
                                        <Save size={16} />
                                    </button>
                                </div>
                            </div>

                            {/* 3. Action URL Input */}
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 ml-1 flex items-center gap-1"><MousePointerClick size={12}/> Redirect Link</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        value={popupData.actionUrl || ''}
                                        onChange={(e) => setPopupData({...popupData, actionUrl: e.target.value})}
                                        placeholder="https://myshop.com"
                                        className="flex-1 px-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                    />
                                    <button 
                                        onClick={() => updatePopup('actionUrl', popupData.actionUrl)}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-all shadow-md active:scale-95"
                                    >
                                        <Save size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                 </div>

                 {/* Image Preview with Button */}
                 {popupData.link && (
                    <div className="mt-6 flex flex-col items-center">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Live Preview:</span>
                        <div className="relative group max-w-sm rounded-lg overflow-hidden border-4 border-gray-100 dark:border-gray-700 shadow-xl">
                            <img src={popupData.link} alt="Popup Preview" className="w-full h-auto object-cover" onError={(e) => e.target.style.display = 'none'} />
                            
                            {/* Button Overlay Preview */}
                            <div className="absolute bottom-4 left-0 right-0 flex justify-center p-2">
                                <a 
                                    href={popupData.actionUrl || '#'} 
                                    className="bg-white text-black font-bold py-2 px-6 rounded-full shadow-lg hover:scale-105 transition-transform text-sm"
                                    onClick={(e) => e.preventDefault()}
                                >
                                    {popupData.btnText || 'Click Here'}
                                </a>
                            </div>
                        </div>
                    </div>
                 )}
            </section>
            {/* Banners */}
            <section>
                <div className="flex justify-between items-center mb-6 border-b dark:border-gray-700 pb-4">
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 flex items-center gap-2"><ImageIcon size={24} /> Home Banners</h3>
                    <button onClick={() => openModal('banner')} className="text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium cursor-pointer"><Plus size={16} /> Add Banner</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {banners.map((banner, index) => (
                        <div key={banner.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden group relative">
                             <div className="h-40 relative overflow-hidden">
                                <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
                                
                                {/* --- Reorder Controls --- */}
                                <div className="absolute top-2 left-2 flex flex-col gap-1 z-20">
                                    <button onClick={() => handleReorder('up', index, banners, 'banner')} className="p-1.5 bg-black/50 text-white rounded-full hover:bg-blue-600 disabled:opacity-30" disabled={index === 0}>
                                        <ArrowUp size={14} />
                                    </button>
                                    <button onClick={() => handleReorder('down', index, banners, 'banner')} className="p-1.5 bg-black/50 text-white rounded-full hover:bg-blue-600 disabled:opacity-30" disabled={index === banners.length - 1}>
                                        <ArrowDown size={14} />
                                    </button>
                                </div>

                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button onClick={() => openModal('banner', banner)} className="p-2 bg-white text-blue-600 rounded-full"><Edit3 size={16} /></button>
                                    <button onClick={() => handleDelete('delete_banner', banner.id)} className="p-2 bg-white text-red-600 rounded-full"><Trash2 size={16} /></button>
                                </div>
                            </div>
                             <div className="p-4"><h4 className="font-bold dark:text-white">{banner.title}</h4></div>
                        </div>
                    ))}
                </div>
            </section>

             {/* Reviews */}
            <section>
                <div className="flex justify-between items-center mb-6 border-b dark:border-gray-700 pb-4">
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 flex items-center gap-2"><Star size={24} /> Client Reviews</h3>
                    <button onClick={() => openModal('review')} className="text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium cursor-pointer"><Plus size={16} /> Add Review</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {reviews.map((review, index) => (
                        <div key={review.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border relative group">
                             {/* --- Reorder Controls --- */}
                            <div className="absolute top-4 left-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleReorder('up', index, reviews, 'review')} className="p-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded hover:bg-blue-100" disabled={index === 0}><ArrowUp size={14}/></button>
                                <button onClick={() => handleReorder('down', index, reviews, 'review')} className="p-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded hover:bg-blue-100" disabled={index === reviews.length -1}><ArrowDown size={14}/></button>
                            </div>

                             <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => openModal('review', review)} className="text-blue-500"><Edit3 size={16} /></button>
                                <button onClick={() => handleDelete('delete_review', review.id)} className="text-red-500"><Trash2 size={16} /></button>
                            </div>
                            <h4 className="font-bold dark:text-white">{review.name}</h4>
                            <p className="text-xs text-gray-500">{review.role}</p>
                            <p className="text-gray-600 dark:text-gray-300 text-sm italic mt-2">"{review.text}"</p>
                        </div>
                    ))}
                </div>
            </section>

             {/* Portfolio */}
             <section>
                 <div className="flex justify-between items-center mb-6 border-b dark:border-gray-700 pb-4">
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 flex items-center gap-2"><Globe size={24} /> Portfolio</h3>
                    <button onClick={() => openModal('portfolio')} className="text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium cursor-pointer"><Plus size={16} /> Add Item</button>
                </div>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {portfolio.map((port, index) => (
                        <div key={port.id} className="relative group rounded-lg overflow-hidden aspect-video">
                            <img src={port.src} alt={port.cat} className="w-full h-full object-cover" />
                            
                             {/* --- Reorder Buttons --- */}
                            <div className="absolute top-2 left-2 flex gap-1 z-20">
                                 <button onClick={() => handleReorder('up', index, portfolio, 'portfolio')} className="p-1 bg-black/60 text-white rounded hover:bg-blue-600" disabled={index === 0}><ArrowUp size={12}/></button>
                                 <button onClick={() => handleReorder('down', index, portfolio, 'portfolio')} className="p-1 bg-black/60 text-white rounded hover:bg-blue-600" disabled={index === portfolio.length - 1}><ArrowDown size={12}/></button>
                            </div>

                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                                <span className="text-xs font-bold uppercase mb-2">{port.cat}</span>
                                <button onClick={() => handleDelete('delete_portfolio', port.id)} className="p-2 bg-red-600 rounded-full"><Trash2 size={16} /></button>
                            </div>
                        </div>
                    ))}
                 </div>
             </section>
        </div>
    );
    const renderAppearance = () => (
        <div className="space-y-8 animate-fadeIn">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Site Appearance</h2>
    
            {/* Background Settings */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-4 flex items-center gap-2">
                    <Flame className="text-orange-500" /> Backgrounds
                </h3>
                
                <div className="flex items-center justify-between mb-4">
                    <span className="text-gray-600 dark:text-gray-300">Enable Background</span>
                    <button 
                        onClick={() => updateSettings('bgEnabled', !siteSettings.bgEnabled)}
                        className={`w-12 h-6 rounded-full transition-colors relative ${siteSettings.bgEnabled ? 'bg-blue-600' : 'bg-gray-300'}`}
                    >
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${siteSettings.bgEnabled ? 'left-7' : 'left-1'}`} />
                    </button>
                </div>
    
                {siteSettings.bgEnabled && (
                    <div className="grid grid-cols-4 gap-4">
                        {bgOptions.map((option) => (
                            <button
                            key={option.id}
                            onClick={() => updateSettings('bgType', option.id)}
                            className={`p-4 rounded-xl border-2 transition-all ${
                                siteSettings.bgType === option.id
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                : 'border-gray-200 dark:border-gray-700'
                            }`}
                            >
                            {option.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>
    
            {/* Effect Settings */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-4 flex items-center gap-2">
                    <Snowflake className="text-blue-400" /> Overlay Effects
                </h3>
                
                <div className="flex items-center justify-between mb-4">
                    <span className="text-gray-600 dark:text-gray-300">Enable Effects</span>
                    <button 
                        onClick={() => updateSettings('effectEnabled', !siteSettings.effectEnabled)}
                        className={`w-12 h-6 rounded-full transition-colors relative ${siteSettings.effectEnabled ? 'bg-blue-600' : 'bg-gray-300'}`}
                    >
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${siteSettings.effectEnabled ? 'left-7' : 'left-1'}`} />
                    </button>
                </div>
    
                {siteSettings.effectEnabled && (
                    <div className="grid grid-cols-4 gap-4">
                        {effectOptions.map((option) => (
                            <button
                            key={option.id}
                            onClick={() => updateSettings('effectType', option.id)}
                            className={`p-4 rounded-xl border-2 transition-all ${
                                siteSettings.effectType === option.id
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                : 'border-gray-200 dark:border-gray-700'
                            }`}
                            >
                            {option.label}
                            </button>
                        ))}
                        
                    </div>
                )}
            </div>
        </div>
    );
    const renderNotifications = () => (
        <div className="space-y-8 animate-fadeIn max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Notification Settings</h2>
            
            <div className={`bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border-t-4 transition-colors duration-500 ${hasUnsavedChanges ? 'border-orange-500' : 'border-green-500'}`}>
                
                {/* Header Section */}
                <div className="flex items-center gap-4 mb-8">
                    <div className={`p-3 rounded-full transition-colors ${hasUnsavedChanges ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                        {hasUnsavedChanges ? <Server size={32} className="animate-bounce" /> : <MessageSquare size={32} />}
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-800 dark:text-white">WhatsApp Integration</h3>
                        <p className="text-sm text-gray-500">
                            {hasUnsavedChanges ? "⚠️ You have unsaved changes!" : "Manage automated order alerts to your WhatsApp."}
                        </p>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Toggle Switch (Auto-Save) */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl border border-gray-100 dark:border-gray-700">
                        <div>
                            <span className="block font-semibold text-gray-700 dark:text-gray-200">Active Status</span>
                            <span className="text-xs text-green-600 font-bold">{notifSettings.on ? "Auto-Saved: ON" : "Auto-Saved: OFF"}</span>
                        </div>
                        <button 
                            onClick={handleToggle} // ✅ මෙතන අලුත් Auto-Save function එක දැම්මා
                            className={`w-14 h-8 rounded-full transition-colors relative shadow-inner ${notifSettings.on ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                        >
                            <div className={`w-6 h-6 bg-white rounded-full absolute top-1 shadow-md transition-all ${notifSettings.on ? 'left-7' : 'left-1'}`} />
                        </button>
                    </div>

                    {/* Phone Number Input */}
                    <div>
                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                            WhatsApp Number {notifSettings.nb !== originalSettings.nb && <span className="text-orange-500 text-xs font-bold">(Unsaved)</span>}
                        </label>
                        <div className="relative">
                            <Phone className={`absolute left-3 top-3 transition-colors ${hasUnsavedChanges ? 'text-orange-500' : 'text-gray-400'}`} size={18} />
                            <input 
                                type="text" 
                                placeholder="Example: 947xxxxxxxx"
                                value={notifSettings.nb}
                                onChange={(e) => setNotifSettings({...notifSettings, nb: e.target.value})}
                                className={`w-full pl-10 pr-4 py-3 rounded-xl border focus:ring-2 outline-none transition-all font-mono
                                    ${notifSettings.nb !== originalSettings.nb 
                                        ? 'border-orange-300 bg-orange-50 dark:bg-orange-900/10 focus:ring-orange-500' 
                                        : 'border-gray-200 dark:border-gray-700 dark:bg-gray-900 focus:ring-green-500'}
                                `}
                            />
                        </div>
                        <p className="text-xs text-gray-400 mt-2 ml-1">Format: Country code without '+' (e.g., 94771234567)</p>
                    </div>

                    {/* Save Button (Dynamic Style) */}
                    <button 
                        onClick={handleSaveNotif}
                        disabled={isNotifSaving || !hasUnsavedChanges} // වෙනස්කම් නැත්නම් Button එක Disable වෙනවා
                        className={`w-full py-3 rounded-xl font-bold text-white shadow-lg transition-all flex justify-center items-center gap-2
                            ${!hasUnsavedChanges 
                                ? 'bg-gray-400 opacity-50 cursor-not-allowed' // වෙනස්කම් නැති විට
                                : 'bg-orange-500 hover:bg-orange-600 hover:scale-[1.02] animate-pulse' // ✅ වෙනස්කම් ඇති විට (Glow වෙනවා)
                            }
                        `}
                    >
                        {isNotifSaving ? 'Saving...' : hasUnsavedChanges ? '⚠️ Save Changes Now' : 'Everything Saved'}
                    </button>
                </div>
            </div>
        </div>
    );
    const renderSecurity = () => (
        <div className="space-y-8 animate-fadeIn max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Security Settings</h2>
            
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border-t-4 border-blue-600">
                <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600">
                        <Shield size={32} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-800 dark:text-white">Change Admin Password</h3>
                        <p className="text-sm text-gray-500">Enter your new password below to update access.</p>
                    </div>
                </div>

                <form onSubmit={handleUpdatePassword} className="space-y-6">
                    {/* New Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">New Password</label>
                        <div className="relative">
                            <Key className="absolute left-3 top-3 text-gray-400" size={18} />
                            <input 
                                type="password" 
                                required
                                placeholder="Enter new password"
                                value={pwData.newPw}
                                onChange={(e) => setPwData({...pwData, newPw: e.target.value})}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            />
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Confirm New Password</label>
                        <div className="relative">
                            <Key className="absolute left-3 top-3 text-gray-400" size={18} />
                            <input 
                                type="password" 
                                required
                                placeholder="Re-enter new password"
                                value={pwData.confirmPw}
                                onChange={(e) => setPwData({...pwData, confirmPw: e.target.value})}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            />
                        </div>
                    </div>

                    {/* Messages (Error/Success) */}
                    {pwMessage.text && (
                        <div className={`p-4 rounded-lg text-sm font-medium flex items-center gap-2 ${pwMessage.type === 'error' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                            {pwMessage.type === 'success' ? <CheckCircle size={16}/> : <Shield size={16}/>}
                            {pwMessage.text}
                        </div>
                    )}

                    {/* Submit Button */}
                    <button 
                        type="submit" 
                        disabled={isPwLoading}
                        className={`w-full py-3 rounded-xl font-bold text-white shadow-lg transition-all flex justify-center items-center gap-2
                            ${isPwLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:scale-[1.02]'}
                        `}
                    >
                        {isPwLoading ? 'Updating...' : 'Update Password'}
                    </button>
                </form>
            </div>
        </div>
    );

    // ------------------------------------------

    return (
        <>
        {isOnline? (
            <SEOHeader title="🟢 Admin Panel"/>):(
            <SEOHeader title="🔴 Admin Panel"/>)
        }
        
        
        {/* Connection Status Bar (Sticky Top) */}
        <div className={`w-full h-1 z-[100] fixed top-0 ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />

        {/* NOTIFICATION TOAST (New Feature) */}
        {notification && (
            <div className={`
                fixed top-4 right-4 z-[999] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 animate-bounce-in
                ${notification.type === 'order' ? 'bg-orange-500 text-white' : 
                  notification.type === 'msg' ? 'bg-blue-500 text-white' : 
                  'bg-gray-800 text-white'}
            `}>
                <div className="bg-white/20 p-2 rounded-full">
                    <Bell size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-lg">{notification.type === 'order' ? 'New Order!' : notification.type === 'msg' ? 'New Message' : 'New Activity'}</h4>
                    <p className="text-sm opacity-90">{notification.text}</p>
                </div>
            </div>
        )}

        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 font-sans text-gray-800 dark:text-gray-200 overflow-hidden pt-1">

            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out shadow-2xl ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0`}>
                <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">AdminPanel</h1>
                    <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-400 hover:text-white cursor-pointer"><X size={24} /></button>
                </div>
                <nav className="p-4 space-y-2">
                    {[
                        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                        { id: 'orders', label: 'Orders', icon: ShoppingCart, count: pendingOrdersCount },
                        { id: 'creations', label: 'Creations', icon: Palette },
                        { id: 'edit', label: 'Edit Site', icon: Globe },
                        { id: 'messages', label: 'Messages', icon: MessageSquare, count: unreadMessagesCount },
                        { id: 'appearance', label: 'Appearance', icon: Sparkles },
                        { id: 'notifications', label: 'Notifications', icon: Bell },
                        { id: 'security', label: 'Security', icon: Shield },
                    ].map((item) => (
                        <button 
                            key={item.id} 
                            onClick={() => setActiveTab(item.id)} 
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer ${activeTab === item.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                        >
                            <div className="flex items-center space-x-3">
                                <item.icon size={20} /> <span className="font-medium">{item.label}</span>
                            </div>
                            {item.count > 0 && <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm animate-pulse">{item.count}</span>}
                        </button>
                    ))}
                      <div className="mt-8 px-4">
                        <div className={`flex items-center gap-2 text-xs font-mono p-2 rounded ${isOnline ? 'text-green-400 bg-green-900/30' : 'text-red-400 bg-red-900/30'}`}>
                            {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
                            {isOnline ? 'SYSTEM ONLINE' : 'DISCONNECTED'}
                        </div>
                    </div>
                </nav>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
                <header className="h-16 bg-white dark:bg-gray-800 shadow-sm flex items-center justify-between px-6 z-40">
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-lg hover:bg-gray-100 md:hidden cursor-pointer"><Menu size={24} /></button>
                    <div className="flex items-center space-x-4 ml-auto"><div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">A</div><span className="text-sm font-medium">Admin</span></div>
                </header>
                <main className="flex-1 overflow-y-auto p-6 md:p-8 relative">
                    {activeTab === 'dashboard' && renderDashboard()}
                    {activeTab === 'orders' && renderOrders()}
                    {activeTab === 'creations' && renderCreations()}
                    {activeTab === 'edit' && renderEditSite()}
                    {activeTab === 'messages' && renderMessages()}
                    {activeTab === 'appearance' && renderAppearance()}
                    {activeTab === 'notifications' && renderNotifications()}
                    {activeTab === 'security' && renderSecurity()}
                </main>
            </div>

            {/* --- CONFIRMATION MODAL --- */}
            {confirmAction && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full shadow-2xl">
                        <h3 className="text-xl font-bold mb-3 dark:text-white">Confirm Action</h3>
                        <p className="text-gray-500 mb-6">Are you sure you want to proceed? This cannot be undone.</p>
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
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white"><h3 className="text-2xl font-bold">Order Details</h3></div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg"><span className="text-xs text-gray-400">Category</span><p className="font-semibold dark:text-white">{selectedOrder.category}</p></div>
                                <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg"><span className="text-xs text-gray-400">Item</span><p className="font-semibold dark:text-white">{selectedOrder.itemTitle}</p></div>
                            </div>
                            <p className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl text-gray-700 dark:text-gray-300 italic">"{selectedOrder.notes}"</p>
                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Contact: {selectedOrder.contact}</span>
                                <span>Date: {new Date(selectedOrder.createdAt).toLocaleString()}</span>
                            </div>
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
                        </div>
                        <div className="p-4 bg-gray-50 dark:bg-gray-900 text-right flex justify-end gap-3">
                             <button onClick={() => handleDelete('delete_message', selectedMessage.id)} className="px-6 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg cursor-pointer">Delete</button>
                            <button onClick={() => setSelectedMessage(null)} className="px-6 py-2 bg-gray-800 text-white rounded-lg cursor-pointer">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- UNIFIED EDITOR MODAL --- */}
            {modalType && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full shadow-2xl overflow-y-auto max-h-[90vh]">
                        <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-white">{editingItem ? 'Edit Item' : 'Add New Item'}</h3>
                        <div className="space-y-4">
                            {modalType !== 'review' && (
                                <div><label className="block text-sm font-medium text-gray-500 mb-1">{modalType === 'portfolio' ? 'Image Source' : 'Image URL'}</label><input type="text" value={modalType === 'portfolio' ? formData.src : formData.image} onChange={(e) => setFormData({ ...formData, [modalType === 'portfolio' ? 'src' : 'image']: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 outline-none" /></div>
                            )}
                            {modalType === 'banner' && (
                                <>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Title</label><input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 outline-none" /></div>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Description</label><textarea value={formData.desc} onChange={(e) => setFormData({ ...formData, desc: e.target.value })} rows="3" className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 outline-none"></textarea></div>
                                </>
                            )}
                             {modalType === 'review' && (
                                <>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Name</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 outline-none" /></div>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Role</label><input type="text" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 outline-none" /></div>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Text</label><textarea value={formData.text} onChange={(e) => setFormData({ ...formData, text: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 outline-none" /></div>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Stars</label><input type="number" value={formData.stars} onChange={(e) => setFormData({ ...formData, stars: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 outline-none" /></div>
                                </>
                            )}
                             {modalType === 'portfolio' && (
                                <div><label className="block text-sm font-medium text-gray-500 mb-1">Category</label><input type="text" value={formData.cat} onChange={(e) => setFormData({ ...formData, cat: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 outline-none" /></div>
                            )}
                            {(modalType === 'creation_cat' || modalType === 'creation_item') && (
                                <>
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Title</label><input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 outline-none" /></div>
                                    {modalType === 'creation_item' && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-500 mb-1">Price (Rs.)</label>
                                            <input 
                                                placeholder="LKR 1500"
                                                value={formData.price || ''} 
                                                onChange={(e) => setFormData({ ...formData, price: e.target.value })} 
                                                className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 outline-none" 
                                            />
                                        </div>
                                    )}
                                    <div><label className="block text-sm font-medium text-gray-500 mb-1">Description</label><textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 outline-none" /></div>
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