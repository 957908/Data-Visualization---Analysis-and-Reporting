import os
import json
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Set style for matplotlib/seaborn
sns.set_theme(style="whitegrid")
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.sans-serif'] = ['Arial', 'Liberation Sans', 'DejaVu Sans', 'sans-serif']

def process_hr_data():
    # Define paths
    input_file = r"C:\Users\kadam\Downloads\25.xlsx"
    base_dir = os.path.dirname(os.path.abspath(__file__))
    output_xlsx = os.path.join(base_dir, "HR_Data_Visualization.xlsx")
    output_json = os.path.join(base_dir, "hr_data.json")
    output_js = os.path.join(base_dir, "data.js")
    charts_dir = os.path.join(base_dir, "charts")
    
    # Create charts directory if it doesn't exist
    os.makedirs(charts_dir, exist_ok=True)
    
    print(f"Reading data from {input_file}...")
    df = pd.read_excel(input_file)
    
    # Ensure Date of Join is in string format for JSON export and datetime for processing
    df['Date of Join'] = pd.to_datetime(df['Date of Join'])
    
    # Compute summaries for metrics
    total_headcount = len(df)
    avg_salary = float(df['Salary'].mean())
    avg_age = float(df['Age'].mean())
    avg_leave_balance = float(df['Leave Balance'].mean())
    
    # Summary Tables for Charts
    job_title_counts = df['Job Title'].value_counts().reset_index()
    job_title_counts.columns = ['Job Title', 'Headcount']
    
    gender_counts = df['Gender'].value_counts().reset_index()
    gender_counts.columns = ['Gender', 'Headcount']
    
    salary_by_edu = df.groupby('Education Qualification')['Salary'].mean().reset_index()
    salary_by_edu.columns = ['Education Qualification', 'Average Salary']
    # Sort education in logical order if possible, or descending by average salary
    salary_by_edu = salary_by_edu.sort_values(by='Average Salary', ascending=False)
    
    df['Join Year'] = df['Date of Join'].dt.year
    hiring_trend = df.groupby('Join Year').size().reset_index()
    hiring_trend.columns = ['Year', 'New Hires']
    hiring_trend = hiring_trend.sort_values(by='Year')
    
    # --- Generate static charts for README/Reports ---
    print("Generating static visualizations...")
    
    # Chart 1: Job Title Distribution
    plt.figure(figsize=(10, 6))
    sns.barplot(data=job_title_counts, y='Job Title', x='Headcount', hue='Job Title', palette='viridis', legend=False)
    plt.title('Employee Headcount by Job Title', fontsize=14, fontweight='bold', pad=15)
    plt.xlabel('Headcount', fontsize=12)
    plt.ylabel('Job Title', fontsize=12)
    plt.tight_layout()
    plt.savefig(os.path.join(charts_dir, 'job_titles.png'), dpi=300)
    plt.close()
    
    # Chart 2: Gender Distribution
    plt.figure(figsize=(6, 6))
    colors = ['#ff9999','#66b3ff']
    plt.pie(gender_counts['Headcount'], labels=gender_counts['Gender'], autopct='%1.1f%%', 
            startangle=90, colors=colors, textprops={'fontsize': 12}, 
            wedgeprops={'edgecolor': 'white', 'linewidth': 1.5})
    plt.title('Gender Distribution', fontsize=14, fontweight='bold', pad=15)
    plt.tight_layout()
    plt.savefig(os.path.join(charts_dir, 'gender_dist.png'), dpi=300)
    plt.close()
    
    # Chart 3: Average Salary by Education
    plt.figure(figsize=(8, 6))
    sns.barplot(data=salary_by_edu, x='Education Qualification', y='Average Salary', hue='Education Qualification', palette='coolwarm', legend=False)
    plt.title('Average Salary by Education Qualification', fontsize=14, fontweight='bold', pad=15)
    plt.ylabel('Average Salary ($)', fontsize=12)
    plt.xlabel('Education Qualification', fontsize=12)
    plt.xticks(rotation=15)
    plt.tight_layout()
    plt.savefig(os.path.join(charts_dir, 'salary_education.png'), dpi=300)
    plt.close()
    
    # Chart 4: Hiring Trend over time
    plt.figure(figsize=(10, 5))
    sns.lineplot(data=hiring_trend, x='Year', y='New Hires', marker='o', color='purple', linewidth=2.5, markersize=8)
    plt.title('Hiring Trend (New Hires per Year)', fontsize=14, fontweight='bold', pad=15)
    plt.xlabel('Year of Joining', fontsize=12)
    plt.ylabel('Number of New Hires', fontsize=12)
    plt.xticks(hiring_trend['Year'])
    plt.grid(True, linestyle='--', alpha=0.7)
    plt.tight_layout()
    plt.savefig(os.path.join(charts_dir, 'hiring_trend.png'), dpi=300)
    plt.close()
    
    # --- Generate HR_Data_Visualization.xlsx using xlsxwriter ---
    print(f"Creating Excel visualization file at {output_xlsx}...")
    
    # Convert dates back to string format for writing to excel cleanly if needed, or keep as datetime
    excel_df = df.copy()
    excel_df['Date of Join'] = excel_df['Date of Join'].dt.strftime('%Y-%m-%d')
    excel_df = excel_df.drop(columns=['Join Year']) # drop temporary column
    
    # Write to Excel
    with pd.ExcelWriter(output_xlsx, engine='xlsxwriter') as writer:
        # Write Raw Data
        excel_df.to_excel(writer, sheet_name='Employee_Data', index=False)
        
        # Access workbook and sheets
        workbook  = writer.book
        worksheet_data = writer.sheets['Employee_Data']
        
        # Add a sheet for summarized metrics
        worksheet_metrics = workbook.add_worksheet('Metrics')
        # Add dashboard sheet at the first position
        worksheet_dash = workbook.add_worksheet('Dashboard')
        
        # --- Format Styles ---
        # KPI formats
        fmt_kpi_label = workbook.add_format({
            'bold': True, 'font_color': '#595959', 'font_size': 10, 
            'align': 'center', 'valign': 'vcenter', 'bg_color': '#F2F2F2',
            'border': 1, 'border_color': '#D9D9D9'
        })
        fmt_kpi_val = workbook.add_format({
            'bold': True, 'font_color': '#0F2537', 'font_size': 16, 
            'align': 'center', 'valign': 'vcenter', 'bg_color': '#F2F2F2',
            'border': 1, 'border_color': '#D9D9D9'
        })
        fmt_kpi_val_curr = workbook.add_format({
            'bold': True, 'font_color': '#0F2537', 'font_size': 16, 
            'align': 'center', 'valign': 'vcenter', 'bg_color': '#F2F2F2',
            'border': 1, 'border_color': '#D9D9D9', 'num_format': '$#,##0'
        })
        
        # Table Header Format
        fmt_header = workbook.add_format({
            'bold': True, 'text_wrap': True, 'valign': 'vcenter',
            'fg_color': '#1F4E79', 'font_color': 'white', 'border': 1
        })
        # Basic currency format
        fmt_curr = workbook.add_format({'num_format': '$#,##0'})
        # Decimal number format
        fmt_dec = workbook.add_format({'num_format': '0.0'})
        
        # --- Setup Dashboard KPIs ---
        # Draw some nice card outlines for KPIs
        # Total Headcount Card (B2:C3)
        worksheet_dash.merge_range('B2:C2', 'TOTAL HEADCOUNT', fmt_kpi_label)
        worksheet_dash.merge_range('B3:C3', total_headcount, fmt_kpi_val)
        
        # Average Salary Card (E2:F3)
        worksheet_dash.merge_range('E2:F2', 'AVERAGE SALARY', fmt_kpi_label)
        worksheet_dash.merge_range('E3:F3', avg_salary, fmt_kpi_val_curr)
        
        # Average Age Card (H2:I3)
        worksheet_dash.merge_range('H2:I2', 'AVERAGE AGE', fmt_kpi_label)
        worksheet_dash.merge_range('H3:I3', avg_age, fmt_kpi_val)
        worksheet_dash.set_row(2, 28) # tall row for kpi values
        
        # Average Leave Balance Card (K2:L3)
        worksheet_dash.merge_range('K2:L2', 'AVG LEAVE BALANCE', fmt_kpi_label)
        worksheet_dash.merge_range('K3:L3', avg_leave_balance, fmt_kpi_val)
        
        # Hide gridlines on the Dashboard sheet
        worksheet_dash.hide_gridlines(2)
        
        # --- Populate Metrics Sheet ---
        # Write Job Title counts
        worksheet_metrics.write(0, 0, 'Job Title', fmt_header)
        worksheet_metrics.write(0, 1, 'Headcount', fmt_header)
        for idx, row in job_title_counts.iterrows():
            worksheet_metrics.write(idx + 1, 0, row['Job Title'])
            worksheet_metrics.write(idx + 1, 1, row['Headcount'])
            
        # Write Gender counts
        worksheet_metrics.write(0, 3, 'Gender', fmt_header)
        worksheet_metrics.write(0, 4, 'Headcount', fmt_header)
        for idx, row in gender_counts.iterrows():
            worksheet_metrics.write(idx + 1, 3, row['Gender'])
            worksheet_metrics.write(idx + 1, 4, row['Headcount'])
            
        # Write Education Salary
        worksheet_metrics.write(0, 6, 'Education Qualification', fmt_header)
        worksheet_metrics.write(0, 7, 'Average Salary', fmt_header)
        for idx, row in salary_by_edu.iterrows():
            worksheet_metrics.write(idx + 1, 6, row['Education Qualification'])
            worksheet_metrics.write(idx + 1, 7, row['Average Salary'], fmt_curr)
            
        # Write Hiring Trend
        worksheet_metrics.write(0, 9, 'Year', fmt_header)
        worksheet_metrics.write(0, 10, 'New Hires', fmt_header)
        for idx, row in hiring_trend.iterrows():
            worksheet_metrics.write(idx + 1, 9, row['Year'])
            worksheet_metrics.write(idx + 1, 10, row['New Hires'])
            
        # Set columns widths in Metrics sheet
        worksheet_metrics.set_column('A:A', 22)
        worksheet_metrics.set_column('D:D', 12)
        worksheet_metrics.set_column('G:G', 25)
        worksheet_metrics.set_column('H:H', 15)
        worksheet_metrics.set_column('J:J', 10)
        
        # Format Raw Employee Data sheet
        # Auto-adjust column widths
        for col_num, col_name in enumerate(excel_df.columns):
            max_len = max(excel_df[col_name].astype(str).map(len).max(), len(col_name)) + 3
            worksheet_data.set_column(col_num, col_num, max_len)
            
        # Apply specific formats to Raw Data columns
        # Salary is column 6 (0-indexed)
        worksheet_data.set_column(6, 6, 15, fmt_curr)
        # Age is column 7
        worksheet_data.set_column(7, 7, 10, fmt_dec)
        
        # --- Create Excel Charts ---
        # 1. Job Title Chart
        chart_job = workbook.add_chart({'type': 'bar'})
        chart_job.add_series({
            'name': 'Employees',
            'categories': ['Metrics', 1, 0, len(job_title_counts), 0],
            'values': ['Metrics', 1, 1, len(job_title_counts), 1],
            'fill': {'color': '#1F4E79'},
        })
        chart_job.set_title({'name': 'Headcount by Job Title'})
        chart_job.set_legend({'none': True})
        chart_job.set_x_axis({'name': 'Headcount'})
        chart_job.set_size({'width': 480, 'height': 320})
        worksheet_dash.insert_chart('B6', chart_job)
        
        # 2. Gender Chart
        chart_gender = workbook.add_chart({'type': 'pie'})
        chart_gender.add_series({
            'categories': ['Metrics', 1, 3, len(gender_counts), 3],
            'values': ['Metrics', 1, 4, len(gender_counts), 4],
            'points': [
                {'fill': {'color': '#FF9999'}}, # Female (pinkish-red)
                {'fill': {'color': '#1F4E79'}}, # Male (blue)
            ],
            'data_labels': {'percentage': True, 'value': False, 'position': 'outside'},
        })
        chart_gender.set_title({'name': 'Gender Distribution'})
        chart_gender.set_size({'width': 350, 'height': 320})
        worksheet_dash.insert_chart('J6', chart_gender)
        
        # 3. Education Salary Chart
        chart_edu = workbook.add_chart({'type': 'column'})
        chart_edu.add_series({
            'categories': ['Metrics', 1, 6, len(salary_by_edu), 6],
            'values': ['Metrics', 1, 7, len(salary_by_edu), 7],
            'fill': {'color': '#5B9BD5'},
        })
        chart_edu.set_title({'name': 'Average Salary by Education'})
        chart_edu.set_legend({'none': True})
        chart_edu.set_y_axis({'name': 'Average Salary ($)', 'num_format': '$#,##0'})
        chart_edu.set_size({'width': 480, 'height': 320})
        worksheet_dash.insert_chart('B23', chart_edu)
        
        # 4. Hiring Trend Chart
        chart_trend = workbook.add_chart({'type': 'line'})
        chart_trend.add_series({
            'categories': ['Metrics', 1, 9, len(hiring_trend), 9],
            'values': ['Metrics', 1, 10, len(hiring_trend), 10],
            'line': {'color': '#7030A0', 'width': 2.25},
            'marker': {'type': 'circle', 'size': 6, 'fill': {'color': '#7030A0'}},
        })
        chart_trend.set_title({'name': 'Hiring Trend (New Hires per Year)'})
        chart_trend.set_legend({'none': True})
        chart_trend.set_y_axis({'name': 'New Hires'})
        chart_trend.set_size({'width': 350, 'height': 320})
        worksheet_dash.insert_chart('J23', chart_trend)
        
        # Set sheet order: Dashboard first, then Employee_Data, then Metrics (hidden)
        # Note: xlsxwriter creates sheets in order of creation. Since we added Dashboard
        # and Metrics, let's make Metrics hidden so it looks cleaner!
        worksheet_metrics.hide()
        
    print("Excel dashboard saved successfully.")
    
    # --- Generate JSON/JS files for Web Dashboard ---
    print(f"Exporting clean JSON data to {output_json}...")
    
    # Format dates as strings for JSON
    web_df = df.copy()
    web_df['Date of Join'] = web_df['Date of Join'].dt.strftime('%Y-%m-%d')
    records = web_df.to_dict(orient='records')
    
    with open(output_json, 'w', encoding='utf-8') as f:
        json.dump(records, f, indent=2, ensure_ascii=False)
        
    print(f"Exporting data.js to {output_js}...")
    with open(output_js, 'w', encoding='utf-8') as f:
        f.write("// Auto-generated data file for the web dashboard\n")
        f.write("const hrData = ")
        json.dump(records, f, indent=2, ensure_ascii=False)
        f.write(";\n")
        
    print("All data processing completed successfully.")

if __name__ == '__main__':
    process_hr_data()
