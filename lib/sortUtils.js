export const formatAndSort = (data) => {
    if (!data) return [];
    return Object.entries(data)
        .map(([id, val]) => ({ id, ...val }))
        .sort((a, b) => (a.orderIndex ?? 9999) - (b.orderIndex ?? 9999));
};