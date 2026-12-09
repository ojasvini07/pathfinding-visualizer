# 🧭 GridFlow — Pathfinding Visualizer

An interactive grid-based pathfinding visualizer built with semantic HTML5, modern CSS3, and vanilla JavaScript, featuring step-by-step search animations, obstacle editing, and live traversal metrics.

## 🌐 Live Demo

👉 **[View Live Demo](https://ojasvini07.github.io/pathfinding-visualizer/)**

---

## 🛠️ Technologies Used

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

## ✨ Features

- **Multiple Pathfinding Algorithms:** Visualize **BFS** (shortest unweighted path), **Dijkstra** (distance-based shortest path), and **DFS** (depth-first exploration) on a customizable grid.
- **Interactive Grid & Brush Modes:** Click or drag to draw and erase walls, or reposition the **Start** and **Target** nodes with automatic path clearing on updates.
- **Adjustable Animation Speed:** Switch between **Slow**, **Medium**, and **Fast** execution speeds with locked controls while animations run.
- **Live Search Statistics & Legend:** Track **Visited** nodes and **Path Length** in real time alongside a color-coded legend and status updates.
- **Clean Board Controls:** Reset only the explored path (`Clear Path`) to compare algorithms on the same wall layout, or reset the entire grid (`Clear Board`).

---

## 📁 Project Structure

```text
├── index.html    # Top control bar, legend, stats bar, and grid stage
├── style.css     # Dark slate/teal theme, grid layout, and node animations
├── script.js     # Grid state, brush controls, BFS/DFS/Dijkstra logic, and playback
└── README.md     # Project documentation
