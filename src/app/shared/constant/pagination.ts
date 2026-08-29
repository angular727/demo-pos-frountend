export const PerPageData = {
    get perPageData() {
      // Retrieve data from local storage
      const localStorageData =  localStorage.getItem('JWT');
      const username = JSON.parse(localStorageData).username;
      const otherSettings = JSON.parse( localStorage.getItem(username)).otherSettings
      
      
  
      // Parse and return data if exists; otherwise, return default value
      return otherSettings.itemsPerPage || 30;
   
    }
 
  };

  export const LoadOrder = {
    get loadOrder() {
      // Retrieve data from local storage
      const localStorageData =  localStorage.getItem('JWT');
      const username = JSON.parse(localStorageData).username;
      const otherSettings = JSON.parse( localStorage.getItem(username)).otherSettings
     
      
  
      // Parse and return data if exists; otherwise, return default value
      return otherSettings.order || "asc";
   
    }
 
  };