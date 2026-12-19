<?php
require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/helpers.php';
require_once __DIR__ . '/../includes/Auth.php';
require_once __DIR__ . '/../includes/student_layout.php';

Auth::requireRole('student');

studentLayoutStart('help', 'Help', false);
?>

<style>
    .help-container {
        max-width: 1000px;
    }
    
    
    .help-search {
        margin-bottom: 2rem;
        position: relative;
    }
    
    .help-search input {
        width: 100%;
        padding: 0.875rem 1rem 0.875rem 2.75rem;
        border: 1.5px solid #d1d5db;
        border-radius: 0.5rem;
        font-size: 0.95rem;
        transition: border-color 0.2s;
    }
    
    .help-search input:focus {
        outline: none;
        border-color: #3b82f6;
    }
    
    .help-search-icon {
        position: absolute;
        left: 1rem;
        top: 50%;
        transform: translateY(-50%);
        color: #9ca3af;
        pointer-events: none;
    }
    
    .help-section {
        margin-bottom: 2rem;
    }
    
    .help-section-title {
        font-size: 0.95rem;
        font-weight: 600;
        color: #1f2937;
        margin-bottom: 1rem;
        padding-bottom: 0.5rem;
        border-bottom: 1px solid #e5e7eb;
    }
    
    .help-item {
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 0.5rem;
        margin-bottom: 0.75rem;
        overflow: hidden;
        transition: all 0.2s;
        cursor: pointer;
    }
    
    .help-item:hover {
        border-color: #cbd5e1;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }
    
    .help-item.hidden {
        display: none;
    }
    
    .help-item-header {
        padding: 1rem 1.25rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: #f9fafb;
    }
    
    .help-item-title {
        font-size: 0.85rem;
        font-weight: 600;
        color: #1f2937;
        margin: 0;
        flex: 1;
    }
    
    .help-item-icon {
        color: #6b7280;
        font-size: 0.875rem;
        transition: transform 0.2s;
    }
    
    .help-item.expanded .help-item-icon {
        transform: rotate(180deg);
    }
    
    .help-item-content {
        max-height: 0;
        overflow: hidden;
        transition: max-height 0.3s ease-out;
    }
    
    .help-item.expanded .help-item-content {
        max-height: 1000px;
    }
    
    .help-item-body {
        padding: 1.25rem;
        border-top: 1px solid #e5e7eb;
    }
    
    .help-item-description {
        font-size: 0.75rem;
        color: #4b5563;
        line-height: 1.6;
        margin: 0 0 1rem 0;
    }
    
    .help-item-steps {
        list-style: none;
        padding: 0;
        margin: 0;
    }
    
    .help-item-steps li {
        padding: 0.5rem 0;
        padding-left: 1.5rem;
        position: relative;
        font-size: 0.75rem;
        color: #374151;
        line-height: 1.6;
    }
    
    .help-item-steps li::before {
        content: "•";
        position: absolute;
        left: 0;
        color: #3b82f6;
        font-weight: bold;
    }
    
    .help-item-steps li + li {
        border-top: 1px solid #f3f4f6;
    }
    
    .help-faq-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }
    
    .help-faq-item {
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 0.5rem;
        overflow: hidden;
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .help-faq-item:hover {
        border-color: #cbd5e1;
    }
    
    .help-faq-item.hidden {
        display: none;
    }
    
    .help-faq-question {
        font-size: 0.9rem;
        font-weight: 600;
        color: #1f2937;
        margin: 0;
        padding: 1rem 1.25rem;
        background: #f9fafb;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .help-faq-answer {
        font-size: 0.85rem;
        color: #4b5563;
        line-height: 1.6;
        margin: 0;
        padding: 1rem 1.25rem;
        border-top: 1px solid #e5e7eb;
        display: none;
    }
    
    .help-faq-item.expanded .help-faq-answer {
        display: block;
    }
    
    .help-faq-icon {
        color: #6b7280;
        font-size: 0.875rem;
        transition: transform 0.2s;
    }
    
    .help-faq-item.expanded .help-faq-icon {
        transform: rotate(180deg);
    }
    
    .help-support-section {
        background: #f9fafb;
        border: 1px solid #e5e7eb;
        border-radius: 0.5rem;
        padding: 2rem;
        text-align: center;
        margin-top: 2rem;
    }
    
    .help-support-title {
        font-size: 0.95rem;
        font-weight: 600;
        color: #1f2937;
        margin: 0 0 0.5rem 0;
    }
    
    .help-support-intro {
        font-size: 0.75rem;
        color: #6b7280;
        margin: 0 0 1.25rem 0;
    }
    
    .help-support-info {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        text-align: left;
        max-width: 500px;
        margin: 0 auto;
    }
    
    .help-support-item {
        font-size: 0.75rem;
        color: #374151;
    }
    
    .help-support-item a {
        color: #2563eb;
        text-decoration: none;
    }
    
    .help-support-item a:hover {
        text-decoration: underline;
    }
    
    .no-results {
        text-align: center;
        padding: 3rem 1rem;
        color: #9ca3af;
    }
    
    .no-results-icon {
        font-size: 3rem;
        margin-bottom: 1rem;
        opacity: 0.5;
    }
</style>

<div class="help-container">
    <!-- Search Bar -->
    <div class="help-search">
        <div class="help-search-icon">🔍</div>
        <input type="text" id="helpSearch" placeholder="Search for help topics, questions, or guides...">
    </div>

    <!-- Getting Started -->
    <div class="help-section">
        <h2 class="help-section-title">Getting Started</h2>
        <div class="help-item" data-category="getting-started">
            <div class="help-item-header" onclick="toggleHelpItem(this)">
                <h3 class="help-item-title">How to enroll in a course</h3>
                <span class="help-item-icon">▼</span>
            </div>
            <div class="help-item-content">
                <div class="help-item-body">
                    <p class="help-item-description">Learn how to enroll in courses available in the system.</p>
                    <ol class="help-item-steps">
                        <li>Go to the <strong>Courses</strong> page from the navigation menu</li>
                        <li>Browse available courses or use the search function</li>
                        <li>Click on a course to view details</li>
                        <li>Click the "Enroll" button if the course is open for enrollment</li>
                        <li>Wait for approval if the course requires it</li>
                    </ol>
                </div>
            </div>
        </div>
        
        <div class="help-item" data-category="getting-started">
            <div class="help-item-header" onclick="toggleHelpItem(this)">
                <h3 class="help-item-title">Understanding your dashboard</h3>
                <span class="help-item-icon">▼</span>
            </div>
            <div class="help-item-content">
                <div class="help-item-body">
                    <p class="help-item-description">Your dashboard provides an overview of your academic activities.</p>
                    <ul class="help-item-steps">
                        <li><strong>Recent Activity:</strong> See your latest assignments, grades, and announcements</li>
                        <li><strong>Upcoming Deadlines:</strong> View assignments and tasks due soon</li>
                        <li><strong>Course Overview:</strong> Quick access to your enrolled courses</li>
                        <li><strong>Statistics:</strong> Track your progress and performance</li>
                    </ul>
                </div>
            </div>
        </div>
        
        <div class="help-item" data-category="getting-started">
            <div class="help-item-header" onclick="toggleHelpItem(this)">
                <h3 class="help-item-title">Setting up your profile</h3>
                <span class="help-item-icon">▼</span>
            </div>
            <div class="help-item-content">
                <div class="help-item-body">
                    <p class="help-item-description">Complete your profile to help instructors know you better.</p>
                    <ol class="help-item-steps">
                        <li>Go to <strong>Settings</strong> from the navigation menu</li>
                        <li>Upload a profile picture (optional but recommended)</li>
                        <li>Update your personal information (name, phone, address)</li>
                        <li>Add a bio to introduce yourself</li>
                        <li>Click "Save Changes" to update your profile</li>
                    </ol>
                </div>
            </div>
        </div>
    </div>

    <!-- Assignments -->
    <div class="help-section">
        <h2 class="help-section-title">Assignments</h2>
        <div class="help-item" data-category="assignments">
            <div class="help-item-header" onclick="toggleHelpItem(this)">
                <h3 class="help-item-title">How to submit assignments</h3>
                <span class="help-item-icon">▼</span>
            </div>
            <div class="help-item-content">
                <div class="help-item-body">
                    <p class="help-item-description">Step-by-step guide to submitting your assignments.</p>
                    <ol class="help-item-steps">
                        <li>Go to the <strong>Assignments</strong> page</li>
                        <li>Click on an assignment to expand it</li>
                        <li>Read the assignment description and requirements</li>
                        <li>Write your submission text in the "Your Work" textarea</li>
                        <li>Attach a file if required (click the upload area or drag and drop)</li>
                        <li>Click the <strong>"Turn In"</strong> button to submit</li>
                        <li>You can unsubmit before the deadline to make changes</li>
                    </ol>
                </div>
            </div>
        </div>
        
        <div class="help-item" data-category="assignments">
            <div class="help-item-header" onclick="toggleHelpItem(this)">
                <h3 class="help-item-title">What file types can I upload?</h3>
                <span class="help-item-icon">▼</span>
            </div>
            <div class="help-item-content">
                <div class="help-item-body">
                    <p class="help-item-description">Supported file formats for assignment submissions.</p>
                    <ul class="help-item-steps">
                        <li><strong>Documents:</strong> PDF, DOC, DOCX, TXT</li>
                        <li><strong>Presentations:</strong> PPT, PPTX</li>
                        <li><strong>Spreadsheets:</strong> XLS, XLSX</li>
                        <li><strong>Images:</strong> PNG, JPG, JPEG</li>
                        <li><strong>Archives:</strong> ZIP</li>
                        <li><strong>Maximum file size:</strong> 20MB per file</li>
                    </ul>
                </div>
            </div>
        </div>
        
        <div class="help-item" data-category="assignments">
            <div class="help-item-header" onclick="toggleHelpItem(this)">
                <h3 class="help-item-title">Viewing assignment feedback</h3>
                <span class="help-item-icon">▼</span>
            </div>
            <div class="help-item-content">
                <div class="help-item-body">
                    <p class="help-item-description">How to access and understand feedback from your instructor.</p>
                    <ol class="help-item-steps">
                        <li>Go to the <strong>Assignments</strong> page</li>
                        <li>Find the assignment that has been graded</li>
                        <li>Expand the assignment to view details</li>
                        <li>Check the "Teacher Feedback" section for comments</li>
                        <li>Review your grade and any suggestions provided</li>
                    </ol>
                </div>
            </div>
        </div>
    </div>

    <!-- Grades -->
    <div class="help-section">
        <h2 class="help-section-title">Grades</h2>
        <div class="help-item" data-category="grades">
            <div class="help-item-header" onclick="toggleHelpItem(this)">
                <h3 class="help-item-title">How do I check my grades?</h3>
                <span class="help-item-icon">▼</span>
            </div>
            <div class="help-item-content">
                <div class="help-item-body">
                    <p class="help-item-description">Access your grades and track your academic performance.</p>
                    <ol class="help-item-steps">
                        <li>Click on <strong>Grades</strong> in the navigation menu</li>
                        <li>View grades organized by course</li>
                        <li>See your average grade for each course</li>
                        <li>Click on individual assignments to see detailed feedback</li>
                        <li>Grades update automatically once instructors mark your work</li>
                    </ol>
                </div>
            </div>
        </div>
        
        <div class="help-item" data-category="grades">
            <div class="help-item-header" onclick="toggleHelpItem(this)">
                <h3 class="help-item-title">Understanding grade calculations</h3>
                <span class="help-item-icon">▼</span>
            </div>
            <div class="help-item-content">
                <div class="help-item-body">
                    <p class="help-item-description">Learn how your grades are calculated and displayed.</p>
                    <ul class="help-item-steps">
                        <li>Each assignment shows your score out of the maximum points</li>
                        <li>Your percentage is calculated as: (Your Score / Max Score) × 100</li>
                        <li>Course average is the average of all graded assignments</li>
                        <li>Color coding: Green (90%+), Blue (80-89%), Yellow (70-79%), Red (&lt;70%)</li>
                    </ul>
                </div>
            </div>
        </div>
    </div>

    <!-- Account Settings -->
    <div class="help-section">
        <h2 class="help-section-title">Account & Settings</h2>
        <div class="help-item" data-category="settings">
            <div class="help-item-header" onclick="toggleHelpItem(this)">
                <h3 class="help-item-title">Changing your password</h3>
                <span class="help-item-icon">▼</span>
            </div>
            <div class="help-item-content">
                <div class="help-item-body">
                    <p class="help-item-description">Keep your account secure by updating your password regularly.</p>
                    <ol class="help-item-steps">
                        <li>Go to <strong>Settings</strong> from the navigation menu</li>
                        <li>Scroll to the "Change Password" section</li>
                        <li>Enter your current password</li>
                        <li>Enter your new password (minimum 6 characters)</li>
                        <li>Confirm your new password</li>
                        <li>Click "Change Password" to save</li>
                    </ol>
                </div>
            </div>
        </div>
        
        <div class="help-item" data-category="settings">
            <div class="help-item-header" onclick="toggleHelpItem(this)">
                <h3 class="help-item-title">Updating your profile picture</h3>
                <span class="help-item-icon">▼</span>
            </div>
            <div class="help-item-content">
                <div class="help-item-body">
                    <p class="help-item-description">Add or change your profile picture.</p>
                    <ol class="help-item-steps">
                        <li>Go to <strong>Settings</strong></li>
                        <li>In the "Profile Picture" section, click "Choose File"</li>
                        <li>Select an image file (JPG, PNG, GIF, WebP - max 5MB)</li>
                        <li>Click "Upload Picture"</li>
                        <li>Your new picture will appear immediately</li>
                    </ol>
                </div>
            </div>
        </div>
    </div>

    <!-- FAQ Section -->
    <div class="help-section">
        <h2 class="help-section-title">Frequently Asked Questions</h2>
        <div class="help-faq-list">
            <div class="help-faq-item" onclick="toggleFAQ(this)">
                <div class="help-faq-question">
                    <span>Can I resubmit assignments?</span>
                    <span class="help-faq-icon">▼</span>
                </div>
                <div class="help-faq-answer">
                    Resubmission depends on your course policy. You can use the "Unsubmit" button if available before the deadline, but contact your instructor if you need to resubmit after grading.
                </div>
            </div>
            
            <div class="help-faq-item" onclick="toggleFAQ(this)">
                <div class="help-faq-question">
                    <span>How do I contact my instructor?</span>
                    <span class="help-faq-icon">▼</span>
                </div>
                <div class="help-faq-answer">
                    You can send private messages directly on assignment pages by scrolling to the "Private Messages" section. You can also check announcements for instructor contact information.
                </div>
            </div>
            
            <div class="help-faq-item" onclick="toggleFAQ(this)">
                <div class="help-faq-question">
                    <span>What if my grade is not showing up?</span>
                    <span class="help-faq-icon">▼</span>
                </div>
                <div class="help-faq-answer">
                    Grades appear once your instructor has graded your submission. If you've submitted an assignment but don't see a grade, your instructor may still be reviewing it. Contact your instructor if you have concerns.
                </div>
            </div>
            
            <div class="help-faq-item" onclick="toggleFAQ(this)">
                <div class="help-faq-question">
                    <span>Can't access a course?</span>
                    <span class="help-faq-icon">▼</span>
                </div>
                <div class="help-faq-answer">
                    Make sure you're enrolled in the course. If you see the course but can't access it, your enrollment may be pending approval. Contact your instructor or administrator for assistance.
                </div>
            </div>
            
            <div class="help-faq-item" onclick="toggleFAQ(this)">
                <div class="help-faq-question">
                    <span>How do I report a technical issue?</span>
                    <span class="help-faq-icon">▼</span>
                </div>
                <div class="help-faq-answer">
                    Email support@schoollms.com with a description of the issue and a screenshot if possible. Our team will respond within 24 hours during business days (Monday to Friday, 9 AM – 5 PM).
                </div>
            </div>
        </div>
    </div>

    <!-- Contact Support -->
    <div class="help-support-section">
        <h2 class="help-support-title">Need More Help?</h2>
        <p class="help-support-intro">We're here to help! Reach out to our support team:</p>
        <div class="help-support-info">
            <div class="help-support-item"><strong>Email:</strong> <a href="mailto:support@schoollms.com">support@schoollms.com</a></div>
            <div class="help-support-item"><strong>Response time:</strong> Within 24 hours</div>
            <div class="help-support-item"><strong>Available:</strong> Monday to Friday, 9 AM – 5 PM</div>
        </div>
    </div>
    
    <div class="no-results" id="noResults" style="display: none;">
        <div class="no-results-icon">🔍</div>
        <h3>No results found</h3>
        <p>Try different keywords or browse the sections above</p>
    </div>
</div>

<script>
    function toggleHelpItem(header) {
        const item = header.closest('.help-item');
        item.classList.toggle('expanded');
    }
    
    function toggleFAQ(item) {
        item.classList.toggle('expanded');
    }
    
    // Search functionality
    const searchInput = document.getElementById('helpSearch');
    const helpItems = document.querySelectorAll('.help-item, .help-faq-item');
    const noResults = document.getElementById('noResults');
    
    searchInput.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase().trim();
        let visibleCount = 0;
        
        helpItems.forEach(item => {
            const text = item.textContent.toLowerCase();
            const matches = text.includes(searchTerm);
            
            if (matches) {
                item.classList.remove('hidden');
                visibleCount++;
            } else {
                item.classList.add('hidden');
            }
        });
        
        // Show/hide no results message
        if (searchTerm && visibleCount === 0) {
            noResults.style.display = 'block';
        } else {
            noResults.style.display = 'none';
        }
        
        // Auto-expand matching items
        if (searchTerm) {
            helpItems.forEach(item => {
                if (!item.classList.contains('hidden')) {
                    item.classList.add('expanded');
                }
            });
        }
    });
</script>

<?php studentLayoutEnd(); ?>
