// Student Lookup Service - Find or create student records

import User from '../models/User.js';

export const findOrCreateStudent = async (studentName, studentRollNo) => {
  try {
    console.log(`🔍 Looking for student: Name="${studentName}", Roll="${studentRollNo}"`);
    
    // First try to find by roll number (most reliable)
    if (studentRollNo && studentRollNo.trim()) {
      let student = await User.findOne({ 
        rollNumber: studentRollNo.trim(), 
        role: 'student' 
      });
      
      if (student) {
        console.log(`✅ Found existing student by roll number: ${student.name} (${student.email}) - ID: ${student._id}`);
        
        // Update name if provided and different
        if (studentName && studentName.trim() && student.name !== studentName.trim()) {
          const oldName = student.name;
          student.name = studentName.trim();
          await student.save();
          console.log(`📝 Updated student name from "${oldName}" to "${student.name}"`);
        }
        return student;
      } else {
        console.log(`❌ No student found with roll number: ${studentRollNo}`);
      }
    }
    
    // Try to find by email if name looks like an email
    if (studentName && studentName.includes('@')) {
      let student = await User.findOne({ 
        email: studentName.toLowerCase().trim(), 
        role: 'student' 
      });
      
      if (student) {
        console.log(`✅ Found existing student by email: ${student.name} (${student.email}) - ID: ${student._id}`);
        
        // Update roll number if provided and different
        if (studentRollNo && studentRollNo.trim() && student.rollNumber !== studentRollNo.trim()) {
          const oldRoll = student.rollNumber;
          student.rollNumber = studentRollNo.trim();
          await student.save();
          console.log(`📝 Updated student roll number from "${oldRoll}" to "${student.rollNumber}"`);
        }
        return student;
      }
    }
    
    // Try to find by name (case insensitive) - but also check for similar emails
    if (studentName && studentName.trim()) {
      // First check if there's a user with a similar email pattern
      const nameForEmail = studentName.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');
      const possibleEmails = [
        `${nameForEmail}@gmail.com`,
        `f${nameForEmail}@gmail.com`,
        `${nameForEmail.substring(0, 10)}@gmail.com`
      ];
      
      for (const email of possibleEmails) {
        const student = await User.findOne({ email, role: 'student' });
        if (student) {
          console.log(`✅ Found existing student by similar email pattern: ${student.name} (${student.email}) - ID: ${student._id}`);
          
          // Update roll number if provided and different
          if (studentRollNo && studentRollNo.trim() && student.rollNumber !== studentRollNo.trim()) {
            const oldRoll = student.rollNumber;
            student.rollNumber = studentRollNo.trim();
            await student.save();
            console.log(`📝 Updated student roll number from "${oldRoll}" to "${student.rollNumber}"`);
          }
          return student;
        }
      }
      
      // Then try name-based search
      let student = await User.findOne({ 
        name: { $regex: new RegExp(`^${studentName.trim()}`, 'i') },
        role: 'student' 
      });
      
      if (student) {
        console.log(`✅ Found existing student by name: ${student.name} (${student.email}) - ID: ${student._id}`);
        
        // Update roll number if provided and different
        if (studentRollNo && studentRollNo.trim() && student.rollNumber !== studentRollNo.trim()) {
          const oldRoll = student.rollNumber;
          student.rollNumber = studentRollNo.trim();
          await student.save();
          console.log(`📝 Updated student roll number from "${oldRoll}" to "${student.rollNumber}"`);
        }
        return student;
      } else {
        console.log(`❌ No student found with name: ${studentName}`);
      }
    }
    
    // Only create new student if we have both name and roll number and no existing student was found
    if (studentName && studentName.trim() && studentRollNo && studentRollNo.trim()) {
      console.log(`🆕 Creating new student account for: ${studentName} (${studentRollNo})`);
      
      // Generate a unique email to avoid duplicate key errors
      const baseEmail = generateStudentEmail(studentName, studentRollNo);
      let email = baseEmail;
      let attempt = 0;
      
      while (attempt < 10) {
        const exists = await User.findOne({ email });
        if (!exists) break;
        attempt++;
        email = baseEmail.replace('@', `${attempt}@`);
      }

      // Generate a secure password
      const password = generateStudentPassword(studentName, studentRollNo);

      const newStudent = new User({
        name: studentName.trim(),
        rollNumber: studentRollNo.trim(),
        role: 'student',
        email,
        password, // Will be hashed by the pre-save middleware
        totalEvaluations: 0,
        averageScore: 0
      });
      
      await newStudent.save();
      console.log(`✅ Created new student: ${newStudent.name} (${newStudent.email}) - Roll: ${newStudent.rollNumber}`);
      return newStudent;
    }
    
    console.log(`⚠️ Insufficient information to create student account (need both name and roll number)`);
    return null;
  } catch (error) {
    console.error('Student lookup/creation error:', error);
    
    // If it's a duplicate key error, try to find the existing student
    if (error.code === 11000) {
      if (error.keyPattern?.rollNumber && studentRollNo) {
        console.log(`🔄 Duplicate roll number detected, finding existing student...`);
        return await User.findOne({ rollNumber: studentRollNo.trim(), role: 'student' });
      }
      if (error.keyPattern?.email) {
        console.log(`🔄 Duplicate email detected, finding existing student...`);
        const email = generateStudentEmail(studentName, studentRollNo);
        return await User.findOne({ email, role: 'student' });
      }
    }
    
    throw error;
  }
};

// Generate email for new students
const generateStudentEmail = (name, rollNo) => {
  const cleanName = (name || 'student').toLowerCase()
    .replace(/[^a-z0-9]/g, '') // Remove special characters
    .substring(0, 10); // Limit length
  const cleanRoll = (rollNo || '001').replace(/[^a-z0-9]/g, '').substring(0, 10);
  return `${cleanName}.${cleanRoll}@student.learnsphere.ai`;
};

// Generate password for new students
const generateStudentPassword = (name, rollNo) => {
  const nameFirst = (name || 'Student').charAt(0).toUpperCase();
  const namePart = (name || 'student').toLowerCase().replace(/[^a-z]/g, '').substring(0, 4);
  const rollPart = (rollNo || '001').replace(/[^a-z0-9]/g, '').substring(0, 6);
  return `${nameFirst}${namePart}@${rollPart}`;
};

// Find student by name or roll number
export const findStudent = async (identifier) => {
  try {
    const student = await User.findOne({
      $or: [
        { name: { $regex: new RegExp(`^${identifier}`, 'i') }, role: 'student' },
        { rollNumber: identifier, role: 'student' },
        { email: identifier.toLowerCase(), role: 'student' }
      ]
    });
    
    return student;
  } catch (error) {
    console.error('Find student error:', error);
    throw error;
  }
};

export default {
  findOrCreateStudent,
  findStudent,
};