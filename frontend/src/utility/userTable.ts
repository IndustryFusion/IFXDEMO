export const groupData =[ 
    { 
    _id:'667a9e5b37a777e2572c033d',
     group_name: 'read_only', 
     create: false, 
     read: true,
     update: false, 
     delete: false, 
     __v: 0 },
     { 
     _id: '667a9e5b37a777e2572c033e',
     group_name: 'create_only',
     create: true, 
     read: true, 
     update: false, 
     delete: false, 
     __v: 0 }, 
     { 
     _id: '667a9e5b37a777e2572c033f',
     group_name: 'update_only',
     create: false, 
     read: true,
     update: true, 
     delete: false,
     __v: 0 }, 
     { 
     _id: '667a9e5b37a777e2572c0340',
     group_name: 'create_update',
     create: true,
     read: true,
     update: true,
     delete: false,
     __v: 0
     }, 
     { _id: '667a9e5b37a777e2572c0341',
     group_name: 'admin',
     create: true, 
     read: true,
     update: true,
     delete: true, 
     __v: 0 
     }
    
     ]

 export const userData = [
        {
            img: "/profile-1.jpg",
            name: "Florence Shaw",
            email: "florence@untitledui.com",
            access:["admin","read"],
            last_active: "Mar 4, 2021",
            date_added: "July 4, 2020",
            status:"active"
        },
        {
            img:"/profile-3.jpg",
            name: "Amelie Laurent",
            email: "amelie@untitledui.com",
            access:["create", "update","admin"],
            last_active:"Mar 4, 2024",
            date_added:"July 4, 2021",
            status:"active"
        },
        {
            img: "/profile-4.jpg",
            name: "Ammar Foley",
            email: "ammar@untitledui.com",
            access:["delete", "update"],
            last_active:"Mar 4, 2024",
            date_added:"June 14, 2020",
            status:"active"
        },
        {
            img: "/profile-2.jpg",
            name: "Sienna Hewitt",
            email: "sienna@untitledui.com",
            access:["admin","delete"],
            last_active:"Mar 4, 2024",
            date_added:"Jan 7, 2020",
            status:"pending"
        },
        {
            img: "/profile-5.jpg",
            name: "Olly Shroeder",
            email: "olly@untitledui.com",
            access:["update", "create"],
            last_active:"Mar 4, 2024",
            date_added:"Apr 8, 2022",
            status:"active"
        }
    ]

  export const syncHistoryData = {
        id : "mongo id",
        companyID : "Ifric ID",
        sync_logs:[
                  {
                    img:"/profile-1.jpg",
                    user_name :"Florence Shaw",
                    mail_id:"florence@untitledui.com",
                    action:"ERP",
                    start_date:"Mar 4, 2024",
                    end_date:"July 4, 2022",
                    total_asset: 19,
                    total_error: 10,
                    details: ["warning",""]          
                  },
                  {
                    img:"/profile-2.jpg",
                    user_name :"Sienna Hewitt",
                    mail_id:"sienna@untitledui.com",
                    action:"FILE",
                    start_date:"Jan 4, 2024",
                    end_date:"July 4, 2022",
                    total_asset: 19,
                    total_error: 10,
                    details: ["warning",""]          
                  },
                  {
                    img:"/profile-3.jpg",
                    user_name :"Florence Shaw",
                    mail_id:"florence@untitledui.com",
                    action:"Scanner",
                    start_date:"Feb 4, 2024",
                    end_date:"July 4, 2022",
                    total_asset: 19,
                    total_error: 10,
                    details: ["warning",""]          
                  },
                  {
                    img:"/profile-4.jpg",
                    user_name :"Florence Shaw",
                    mail_id:"florence@untitledui.com",
                    action:"ERP",
                    start_date:"Dec 14, 2023",
                    end_date:"July 4, 2022",
                    total_asset: 19,
                    total_error: 10,
                    details: ["warning",""]          
                  },
                  {
                    img:"/profile-5.jpg",
                    user_name :"Olly Shroeder",
                    mail_id:"olly@untitledui.com",
                    action:"Scanner",
                    start_date:"Oct 24, 2023",
                    end_date:"July 4, 2022",
                    total_asset: 19,
                    total_error: 10,
                    details: ["warning",""]          
                  }
           ]
        }

export const addUserData = [
  {
  product:"DPP Creator",
  product_roles:["viewer","creator","editor","all"],
  last_active:"Jul 23, 2024"
  },
  {
    product:"Digital Product Pass",
    product_roles:["viewer","creator","editor","all"],
    last_active:"Jul 23, 2024"
  },
  {
    product:"Template Sandbox",
    product_roles:["viewer","creator","editor","all"],
    last_active:"Jul 23, 2024"
  },
  {
    product:"PDT",
    product_roles:["viewer","creator","editor","all"],
    last_active:"Jul 23, 2024"
  },
  {
    product:"Factory Server",
    product_roles:["viewer","creator","editor","all"],
    last_active:"Jul 23, 2024"
  }
]

export const addGroupData =[
  {
  group_name:"read_only",
  access:"1 product"
  },
  {
  group_name:"create_only",
  access:"1 product"
  },
  {
  group_name:"update_only",
  access:"1 product"
  },
  {
  group_name:"create_update",
  access:"1 product"
  },
  {
  group_name:"admin",
  access:"1 product"
  }
]