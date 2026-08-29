

export class ObjToParams{

  // toParams = (obj) => {
  //   return Object.keys(obj).map((key) => {
  //     return encodeURIComponent(key) + "=" + encodeURIComponent(obj[key]);
  //   }).join("&");
  // };
   dynamicParams = (obj, parentKey = null) => {
    const queryString = [];
  
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const fullKey = parentKey ? `${parentKey}[${key}]` : key;
  
        if (typeof obj[key] === 'object' && obj[key] !== null) {
          // Recursively handle nested objects
          queryString.push(this.dynamicParams(obj[key], fullKey));
        } else {
          queryString.push(encodeURIComponent(fullKey) + '=' + encodeURIComponent(obj[key]));
        }
      }
    }
  
    return queryString.join('&');
  };
  // dynamicParams= (obj)=>{
  //   const queryString = [];
  //   for (const key in obj) {
  //     if (obj.hasOwnProperty(key)) {
  //       queryString.push(encodeURIComponent(key) + '=' + encodeURIComponent(obj[key]));
  //     }
  //   }
  //   return queryString.join('&');
  // }


  fromArrayToPrams = (name,values) => {
    return name+"=" + values.map(value => `${encodeURIComponent(value)}`).join("&"+name+"=");
  };
  

  

  
}
