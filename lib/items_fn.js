export const addItem = async (catId, itemData) => {
    try {
      const res = await fetch(`/api/admin/items?catId=${catId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData),
      });
      if (!res.ok) throw new Error('Failed to add item');
      return await res.json();
    } catch (error) {
      console.error(error);
    }
  };
  
  // 2. Update Item (PUT)
  export const updateItem = async (catId, itemData) => {
    try {
      const res = await fetch(`/api/admin/items?catId=${catId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData),
      });
      if (!res.ok) throw new Error('Failed to update item');
      return await res.json();
    } catch (error) {
      console.error(error);
    }
  };
  
  // 3. Delete Item (DELETE)
  // මෙතන catId සහ itemId දෙකම යවන්න ඕන
  export const deleteItem = async (catId, itemId) => {
    try {
      const res = await fetch(`/api/admin/items?catId=${catId}&itemId=${itemId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete item');
      return await res.json();
    } catch (error) {
      console.error(error);
    }
};

export const getEditData = async (type) => {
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