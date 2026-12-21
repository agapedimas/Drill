function showContextMenu(items, element, event) {
    if (Array.isArray(items) === false)
        throw new Error("Please provide Items in array.");

    if (event == null)
        throw new Error("Please provide event.");

    function convertItem(item) {
        if (item.type === "separator")
            return "separator";
        
        const newItem = {
            Title: item.label,
            Icon: item.icon,
            Show: item.isHidden != true,
            Type: item.type,
            Action: item.onclick,
            Checked: item.isChecked,
            Submenu: item.submenu ? item.submenu.map(convertItem) : null
        };
        return newItem;
    }

    items = items.map(convertItem);
    Components.ContextMenu.Open(items, element, event);
}