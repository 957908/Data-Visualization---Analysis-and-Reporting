# HR Data Analysis & Interactive Visualizations

Welcome to the **HR Data Analysis and Reporting** repository. This project contains a comprehensive analysis and set of visualizations generated from the employee dataset (`25.xlsx`), which represents a cohort of 161 employees across various departments.

This repository features:
1. **Interactive Web Dashboard**: A premium, local-running HTML/CSS/JS dashboard using Chart.js with responsive filters, live KPIs, and a searchable/sortable directory.
2. **Formatted Excel Dashboard**: A customized Excel workbook (`HR_Data_Visualization.xlsx`) containing formatted tables, styling, KPI cards, and native Excel charts.
3. **Exploratory Data Analysis (EDA)**: A Jupyter Notebook detailing statistical insights, correlations, and demographics.
4. **Python Automation Script**: A processing script (`process_data.py`) that handles cleaning, exports structured JSON/JS data, and compiles the Excel dashboard.

---

## 📁 Repository Structure

```text
├── README.md                          # Project overview and documentation (this file)
├── .gitignore                         # Standard git ignore patterns
└── Hr-data-analysis/
    ├── process_data.py                # Python script to load raw data, compile Excel sheet, and generate charts
    ├── HR_Data_Visualization.xlsx     # Clean Excel file with native charts and formatting
    ├── HR_Data_Analysis.ipynb         # Jupyter Notebook detailing the EDA
    ├── hr_data.json                   # Structured JSON representation of the raw data
    ├── data.js                        # JavaScript embedded data for the web dashboard
    ├── index.html                     # Web dashboard HTML structure
    ├── styles.css                     # Custom glassmorphism dark-mode styles
    ├── script.js                      # Chart.js visualizations and dashboard interaction logic
    └── charts/                        # Saved static visualizations (PNG format)
        ├── gender_dist.png            # Pie chart showing gender percentage
        ├── hiring_trend.png           # Line chart of employee join dates over time
        ├── job_titles.png             # Horizontal bar chart of roles
        └── salary_education.png       # Vertical bar chart of salary averages by education
```

---

## 📈 Key Insights & Summary Findings

### 👥 1. Workforce Demographics
- **Headcount**: The company has a total headcount of **161 employees**.
- **Gender Balance**: The gender ratio is very balanced: **54.7% Female** (88 employees) and **45.3% Male** (73 employees).
- **Age Distribution**: The workforce is predominantly young, with **142 employees (88.2%) falling in the 21-40 age group**. The remaining workforce consists of 10 employees (6.2%) in the 41-60 group, and 9 employees (5.6%) in the 61-80 group. The average age is **35.2 years**.

### 💼 2. Job Roles & Departmental Distribution
Employees are distributed across 10 specialized roles:
- **Packaging Associate**: 13.7% (22 employees)
- **Production Operator**: 12.4% (20 employees)
- **Sales Representative**: 11.2% (18 employees)
- **Chocolatier**: 10.6% (17 employees)
- **Quality Control**: 10.6% (17 employees)
- **Product Manager**: 9.9% (16 employees)
- **Research Analyst**: 9.9% (16 employees)
- **Research Scientist**: 9.3% (15 employees)
- **Marketing Specialist**: 6.2% (10 employees)
- **Marketing Manager**: 6.2% (10 employees)

### 🎓 3. Education Qualification & Compensation
Average compensation correlates clearly with formal education levels:
1. **Master's Degree**: **$70,165** (29 employees)
2. **Bachelor's Degree**: **$58,959** (49 employees)
3. **Diploma**: **$47,724** (41 employees)
4. **High School Diploma**: **$43,710** (42 employees)

- **Overall Average Salary**: **$54,231** (range: $28,900 to $85,000).
- **Average Leave Balance**: **16.4 days** (range: 2 to 37 days).

### 📅 4. Hiring Trajectory
Hiring has remained steady with minor fluctuations between **2017** and **2023**, with a slight peak in new hires in **2020**:
- **2017**: 14 Hires
- **2018**: 23 Hires
- **2019**: 28 Hires
- **2020**: 34 Hires
- **2021**: 29 Hires
- **2022**: 28 Hires
- **2023**: 5 Hires (Partial year data)

---

## 🚀 How to View and Run

### 🖥️ Option A: The Interactive Web Dashboard (Recommended)
You do not need to host this app on a web server or configure dependencies. It is built to run directly on your browser:
1. Navigate to the `Hr-data-analysis` folder.
2. Open `index.html` in your favorite web browser (double-click the file or right-click -> Open With).
3. Use the filter boxes at the top to slice the data by **Job Title**, **Gender**, **Education**, or **Age Group**. All KPI blocks and charts will dynamically recalculate.
4. Click the "Employee Directory" tab on the sidebar to view a searchable registry. You can sort by columns, search by name, and download the current filtered subset as a **CSV file**.

### 📊 Option B: The Formatted Excel Dashboard
1. Open the file `Hr-data-analysis/HR_Data_Visualization.xlsx` in Microsoft Excel.
2. View the **Dashboard** sheet, which displays formatted KPI cards and native interactive column/line/pie charts.
3. Access the raw data on the **Employee_Data** worksheet (formatted as a clean, sortable Excel Table).

### ⚙️ Option C: Run Python Processing Script
To recalculate metrics, export updated JSON datasets, or re-render static PNG charts:
1. Install dependencies:
   ```bash
   pip install pandas openpyxl xlsxwriter matplotlib seaborn
   ```
2. Run the processing script:
   ```bash
   python Hr-data-analysis/process_data.py
   ```
   *Note: This script references `C:\Users\kadam\Downloads\25.xlsx` as its input source. You can modify the path within the script if your input file moves.*
