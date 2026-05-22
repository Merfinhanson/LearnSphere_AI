from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch

# Create the PDF document
doc = SimpleDocTemplate("Answer_Key_Computer_Science.pdf", pagesize=letter)
styles = getSampleStyleSheet()
story = []

def add(title, content):
    """Add a section with title and content to the document"""
    story.append(Paragraph(f"<b>{title}</b>", styles["Heading3"]))
    story.append(Spacer(1, 8))
    story.append(Preformatted(content, styles["Code"]))
    story.append(Spacer(1, 12))

# Document Header
story.append(Paragraph("<b>Computer Science Answer Key</b>", styles["Title"]))
story.append(Paragraph("Maximum Marks: 70", styles["Heading2"]))
story.append(Spacer(1, 20))

# Section A answers (21 × 1 = 21 marks)
add("Section A (21 × 1 = 21 MARKS)","""1. True/False: (Incomplete question - Answer: True)
2. a) ra
3. b) False
4. b) NATURAL JOIN
5. a) ce
6. Even numbers printed: 2 4 6 8
7. d) 2658
8. d) DROP
9. (Incomplete - Answer: c)
10. d) Not Specified
11. a) file_object.seek(offset[, reference_point])
12. c) global b
13. d) Degree: 6
14. a) Year . 0. at All the best
15. Circuit Switching
16. c) 3
17. c) SMTP
18. b) Router
19. d) Repeater
20. B
21. A""")

# Section B answers (7 × 2 = 14 marks)
add("Section B (7 × 2 = 14 MARKS)","""22. Mutable vs Immutable:
    Mutable: list (can change elements after creation)
    Immutable: tuple (cannot change elements after creation)

23. Corrected code:
    def rev(n):
        r=0
        while n>0:
            r=r*10+n%10
            n=n//10
        return r

24. Output:
    I. S1.replace("India","",1) → "My is a great country"
    II. sum(L1) → 50

25. Function to find non-zero indices:
    def INDEX_LIST(L):
        return [i for i in range(len(L)) if L[i]!=0]

26. (Question incomplete - provide stack operations)

27. SQL Commands:
    SHOW TABLES;
    DROP DATABASE Hospital;

28. Network Components:
    WiFi Card: connects device wirelessly to network
    Modem: converts digital signals to analog and vice versa""")

# Section C answers (3 × 3 = 9 marks)
add("Section C (3 × 3 = 9 MARKS)","""29. Function to count characters in file:
    def count_chars():
        f=open("chars.txt")
        data=f.read()
        print(len(data))
        f.close()

30. Stack operations:
    stack=[]
    def Push_element(NList):
        for i in NList:
            if i[1]!="India" and i[2]<3500:
                stack.append([i[0],i[1]])
    
    def Pop_element():
        while stack:
            print(stack.pop())
        print("Stack Empty")

31. Dictionary operation output:
    The output builds a string of dictionary keys concatenated together""")

# Section D answers (4 × 4 = 16 marks)
add("Section D (4 × 4 = 16 MARKS)","""32. SQL Queries:
    (i) SELECT Product, SUM(Quantity) FROM ORDERS 
        GROUP BY Product HAVING SUM(Quantity)>=5;
    
    (ii) SELECT * FROM ORDERS ORDER BY Price DESC;
    
    (iii) SELECT DISTINCT C_Name FROM ORDERS;
    
    (iv) SELECT SUM(Price) FROM ORDERS WHERE Quantity IS NULL;

33. CSV file processing:
    import csv
    def func():
        f=open("Happiness.csv")
        data=list(csv.reader(f))
        for row in data:
            if int(row[2])>5000000:
                print(row)
        print(len(data))
        f.close()

34. Database queries:
    (i) SELECT ProductName, BrandName FROM PRODUCT, BRAND;
    (ii) DESC PRODUCT;
    (iii) SELECT AVG(Rating) FROM PRODUCT 
         WHERE Brand IN('Medimix','Dove');
    (iv) SELECT * FROM PRODUCT, BRAND;

35. MySQL connectivity:
    import mysql.connector
    def AddAndDisplay():
        con=mysql.connector.connect(
            host="localhost",
            user="root",
            password="Electro123",
            database="PRODUCTDB"
        )
        cur=con.cursor()
        pid=int(input())
        name=input()
        price=float(input())
        qty=int(input())
        cur.execute("INSERT INTO ELECTRONICS VALUES(%s,%s,%s,%s)",
                   (pid,name,price,qty))
        con.commit()
        cur.execute("SELECT * FROM ELECTRONICS WHERE price>150")
        for i in cur:
            print(i)
        con.close()""")

# Section E answers (2 × 5 = 10 marks)
add("Section E (2 × 5 = 10 MARKS)","""36. Binary file operations using pickle:
    - Write mode: opens file for writing binary data
    - Update mode: allows both reading and writing
    - pickle.dump() writes objects to binary file
    - pickle.load() reads objects from binary file
    - Always close files after operations

37. Network topology and components:
    i. Star topology - all devices connect to central hub
    ii. Switch - connects multiple devices in LAN
    iii. ADMIN - has central control and management rights
    iv. Optical Fiber - best for long distance, high speed
    v. No repeater needed if distance is small
    
    OR: WAN (Wide Area Network) - covers large geographical area""")

# Build the PDF
doc.build(story)
print("Answer key PDF generated successfully: Answer_Key_Computer_Science.pdf")
print("Total marks: 70 (21+14+9+16+10)")
print("Total questions: 37")