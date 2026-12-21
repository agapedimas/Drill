class AlertOption {
    constructor(label, type, onclick) {
        this.label = label;
        this.type = type;
        this.onclick = onclick;
    }
}

function showAlert(title, message, options) {
    if (Array.isArray(options) === false)
        throw new Error("Please provide Options in array.");

    if (options[0].constructor.name != "AlertOption")
        throw new Error("Options should be an instance of AlertOption.");
    
    if (title == null || message == null)
        throw new Error("Please provide Title and Message.");

    options = options.map(function(option) {
        const newOption = {
            Title: option.label,
            Type: option.type,
            Action: option.onclick
        };
        return newOption;
    });

    Components.ActionSheet.Open({
        Title: title,
        Description: message,
        Actions: options
    });
}