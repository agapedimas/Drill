function fetchApi(url, method = "GET", formData) {
    return new Promise(async function(resolve, reject) {
        if (formData && formData instanceof FormData === false) {
            throw new Error("Data type of body should be FormData.");
        }
        
        try {
            const response = await fetch(url, {
                method: method,
                body: formData
            });

            const responseBody = await response.json();
            
            if (response.ok) {
                resolve(responseBody);
            }
            else {
                throw new Error(responseBody.message ?? responseBody.data.errorCode);
            }
        }
        catch(error) {
            reject(error);
        }
    })
}