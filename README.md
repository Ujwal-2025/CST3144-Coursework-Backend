# CST3144 Coursework - AFTER school Activities

student name: Ujwal Kumar Reddy


## Links

- [Vue.js App] GitHub repository: https://github.com/Ujwal-2025/CST3144-Coursework-Frontend-
- [Vue.js App] GitHub Pages: https://ujwal-2025.github.io/CST3144-Coursework-Frontend-/
- [Express.js App] GitHub repository: https://github.com/Ujwal-2025/CST3144-Coursework-Backend
- [Express.js App] Render route that returns all lessons: https://m01035016-after-school.onrender.com/collection/lessons


## REST API routes

  Method          Route                         What it does 

    GET      /collection/lessons         Returns all lessons as JSON 
    POST     /collection/orders          Saves a new order to the orders collection 
    PUT      /collection/lessons/:id     Updates any attribute of a lesson (used to set available spaces) 
    GET      /search?q=term              Returns lessons whose subject, location, price or spaces match the search term 
    GET      /images/:file               Returns a lesson image, or "Image not found" if it does not exist 


## Middleware

- Logger: prints the method, URL and time of every request to the console.
- Static images: returns lesson images from the images folder, or a 404 error message.


