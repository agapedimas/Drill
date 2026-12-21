function showNotification(id, title, message, icon) {
    if (title == null || message == null)
        throw new Error("Please provide Title and Message.");

    Components.Notification.Send({
        Id: id,
        Title: title, 
        Message: message,
        Icon: icon
    }); 
}

function clearNotification(id) {
    Components.Notification.Remove(id);
}