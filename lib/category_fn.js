// 1. අලුත් Category එකක් Add කරන්න (POST)
export const addCategory = async (categoryData) => {
    try {
      const res = await fetch('/api/admin/cat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryData), // මෙතනදී items:[] යවන්න ඕන නෑ, API එකෙන් ඒක දානවා
      });
      if (!res.ok) throw new Error('Failed to add');
      return await res.json();
    } catch (error) {
        alert(error)
      console.error(error);
    }
};
  
  // 2. තියෙන එකක් Edit කරන්න (PUT)
export const updateCategory = async (updatedData) => {
    try {
      const res = await fetch('/api/admin/cat', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      if (!res.ok) throw new Error('Failed to update');
      return await res.json();
    } catch (error) {
      console.error(error);
    }
};
  
  // 3. Delete කරන්න (DELETE)
export const deleteCategory = async (id) => {
    try {
      // Delete request එකේ body එකක් නැති නිසා ID එක URL query parameter එකක් විදියට යවනවා
      const res = await fetch(`/api/admin/cat?id=${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete');
      return await res.json();
    } catch (error) {
      console.error(error);
    }
};