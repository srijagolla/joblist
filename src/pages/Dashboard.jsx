// import { useCallback, useEffect, useMemo, useState } from "react";
// import API from "../sevices/api";

// const emptyJob = {
//     title: "",
//     company: "",
//     location: "",
//     jobType: "Full-time",
//     salaryRange: "",
//     skills: "",
//     interests: "",
//     description: "",
//     responsibilities: "",
//     requirements: ""
// };

// const emptyApplication = {
//     applicantName: "",
//     applicantEmail: "",
//     applicantSkills: "",
//     coverLetter: ""
// };

// const emptyAuth = {
//     name: "",
//     email: "",
//     password: "",
//     role: "USER"
// };

// function getErrorMessage(error, fallbackMessage) {
//     const detail = error.response?.data?.detail || error.response?.data?.message || error.response?.data;

//     if (typeof detail === "string" && detail.trim()) {
//         return detail;
//     }

//     return fallbackMessage;
// }

// function Dashboard() {

//     const [jobs, setJobs] = useState([]);
//     const [selectedJob, setSelectedJob] = useState(null);
//     const [applications, setApplications] = useState([]);
//     const [authMode, setAuthMode] = useState("login");
//     const [authForm, setAuthForm] = useState(emptyAuth);
//     const [currentUser, setCurrentUser] = useState(() => {
//         const savedUser = localStorage.getItem("jobPortalUser");
//         return savedUser ? JSON.parse(savedUser) : null;
//     });
//     const [filters, setFilters] = useState({
//         search: "",
//         skills: "",
//         interests: "",
//         location: ""
//     });
//     const [jobForm, setJobForm] = useState(emptyJob);
//     const [applicationForm, setApplicationForm] = useState(emptyApplication);
//     const [trackEmail, setTrackEmail] = useState("");
//     const [loading, setLoading] = useState(false);
//     const [message, setMessage] = useState("");

//     const registerUser = async (event) => {
//         event.preventDefault();
//         setMessage("");

//         try {
//             const response = await API.post("/register", authForm);
//             const user = {
//                 id: response.data.id,
//                 name: response.data.name,
//                 email: response.data.email,
//                 role: response.data.role
//             };

//             setCurrentUser(user);
//             localStorage.setItem("jobPortalUser", JSON.stringify(user));
//             setApplicationForm((currentForm) => ({
//                 ...currentForm,
//                 applicantName: user.name || "",
//                 applicantEmail: user.email || ""
//             }));
//             setTrackEmail(user.email || "");
//             setAuthMode("login");
//             setMessage("Registration successful. You can now log in with this account.");
//         } catch (error) {
//             setMessage(getErrorMessage(error, "Registration failed. Try another email or check the backend."));
//             console.log(error);
//         }
//     };

//     const loginUser = async (event) => {
//         event.preventDefault();
//         setMessage("");

//         try {
//             const response = await API.post("/login", {
//                 email: authForm.email,
//                 password: authForm.password
//             });

//             if (typeof response.data === "string" && response.data.includes("Invalid")) {
//                 setMessage("Invalid email or password.");
//                 return;
//             }

//             const user = {
//                 name: authForm.name || authForm.email.split("@")[0],
//                 email: authForm.email,
//                 role: authForm.role
//             };

//             localStorage.setItem("token", response.data);
//             localStorage.setItem("jobPortalUser", JSON.stringify(user));
//             setCurrentUser(user);
//             setApplicationForm((currentForm) => ({
//                 ...currentForm,
//                 applicantName: user.name,
//                 applicantEmail: user.email
//             }));
//             setTrackEmail(user.email);
//             setMessage("Login successful.");
//         } catch (error) {
//             setMessage(getErrorMessage(error, "Login failed. Check your credentials and backend connection."));
//             console.log(error);
//         }
//     };

//     const logoutUser = () => {
//         localStorage.removeItem("token");
//         localStorage.removeItem("jobPortalUser");
//         setCurrentUser(null);
//         setMessage("Logged out.");
//     };

//     const queryParams = useMemo(() => {
//         const params = {};

//         Object.entries(filters).forEach(([key, value]) => {
//             if (value.trim()) {
//                 params[key] = value.trim();
//             }
//         });

//         return params;
//     }, [filters]);

//     const fetchJobs = useCallback(async () => {
//         setLoading(true);
//         setMessage("");

//         try {
//             const response = await API.get("/jobs", { params: queryParams });
//             setJobs(response.data);

//             if (response.data.length > 0) {
//                 setSelectedJob(response.data[0]);
//             } else {
//                 setSelectedJob(null);
//             }
//         } catch (error) {
//             setMessage(getErrorMessage(error, "Unable to load jobs. Make sure FastAPI or Spring Boot is running."));
//             console.log(error);
//         } finally {
//             setLoading(false);
//         }
//     }, [queryParams]);

//     useEffect(() => {
//         const timer = window.setTimeout(() => {
//             fetchJobs();
//         }, 0);

//         return () => window.clearTimeout(timer);
//     }, [fetchJobs]);

//     const loadJobDetails = async (jobId) => {
//         try {
//             const response = await API.get(`/jobs/${jobId}`);
//             setSelectedJob(response.data);
//             setMessage("");
//         } catch (error) {
//             setMessage("Could not open job details.");
//             console.log(error);
//         }
//     };

//     const createJob = async (event) => {
//         event.preventDefault();
//         setMessage("");

//         try {
//             const response = await API.post("/jobs", jobForm);
//             setJobs((currentJobs) => [response.data, ...currentJobs]);
//             setSelectedJob(response.data);
//             setJobForm(emptyJob);
//             setMessage("Job posted successfully.");
//         } catch (error) {
//             setMessage("Job posting failed. Please check the backend connection.");
//             console.log(error);
//         }
//     };

//     const submitApplication = async (event) => {
//         event.preventDefault();

//         if (!selectedJob) {
//             setMessage("Select a job before applying.");
//             return;
//         }

//         try {
//             const payload = {
//                 ...applicationForm,
//                 jobId: selectedJob.id,
//                 userId: 1
//             };

//             const response = await API.post("/applications", payload);
//             setApplications((currentApplications) => [response.data, ...currentApplications]);
//             setApplicationForm(emptyApplication);
//             setMessage(`Application submitted. Status: ${response.data.status}`);
//         } catch (error) {
//             setMessage("Application submission failed.");
//             console.log(error);
//         }
//     };

//     const trackApplications = async (event) => {
//         event.preventDefault();

//         if (!trackEmail.trim()) {
//             setMessage("Enter an email to track applications.");
//             return;
//         }

//         try {
//             const response = await API.get("/applications/track", {
//                 params: { email: trackEmail.trim() }
//             });
//             setApplications(response.data);
//             setMessage(response.data.length ? "Applications loaded." : "No applications found for this email.");
//         } catch (error) {
//             setMessage("Could not track applications.");
//             console.log(error);
//         }
//     };

//     const updateStatus = async (applicationId, status) => {
//         try {
//             const response = await API.put(`/applications/${applicationId}/status`, { status });
//             setApplications((currentApplications) =>
//                 currentApplications.map((application) =>
//                     application.id === applicationId ? response.data : application
//                 )
//             );
//             setMessage("Application status updated.");
//         } catch (error) {
//             setMessage("Could not update status.");
//             console.log(error);
//         }
//     };

//     const handleFilterChange = (event) => {
//         setFilters({
//             ...filters,
//             [event.target.name]: event.target.value
//         });
//     };

//     const handleJobChange = (event) => {
//         setJobForm({
//             ...jobForm,
//             [event.target.name]: event.target.value
//         });
//     };

//     const handleApplicationChange = (event) => {
//         setApplicationForm({
//             ...applicationForm,
//             [event.target.name]: event.target.value
//         });
//     };

//     const handleAuthChange = (event) => {
//         setAuthForm({
//             ...authForm,
//             [event.target.name]: event.target.value
//         });
//     };

//     return (
//         <main>
//             <section className="hero-section">
//                 <div>
//                     <p className="eyebrow">PS-13 Job Listing and Application Interface</p>
//                     <h1>Job Portal</h1>
//                     <p className="hero-copy">
//                         Browse openings, discover roles by skills and interests, view job details,
//                         apply for positions, and track application status in one workflow.
//                     </p>
//                 </div>
//                 <div className="hero-stats" aria-label="Project capability summary">
//                     <span><strong>{jobs.length}</strong> Jobs</span>
//                     <span><strong>{applications.length}</strong> Tracked</span>
//                     <span><strong>4</strong> Core Features</span>
//                 </div>
//             </section>

//             <section className="auth-panel">
//                 <div>
//                     <p className="eyebrow">Account Access</p>
//                     <h2>{currentUser ? `Welcome, ${currentUser.name}` : "Login or Register"}</h2>
//                     <p>
//                         Registered users can apply for jobs and use their email to track application status.
//                     </p>
//                 </div>

//                 {currentUser ? (
//                     <div className="user-card">
//                         <span>{currentUser.email}</span>
//                         <strong>{currentUser.role || "USER"}</strong>
//                         <button className="secondary-button" type="button" onClick={logoutUser}>
//                             Logout
//                         </button>
//                     </div>
//                 ) : (
//                     <form className="auth-form" onSubmit={authMode === "login" ? loginUser : registerUser}>
//                         <div className="mode-switch" aria-label="Authentication mode">
//                             <button
//                                 className={authMode === "login" ? "active" : ""}
//                                 type="button"
//                                 onClick={() => setAuthMode("login")}
//                             >
//                                 Login
//                             </button>
//                             <button
//                                 className={authMode === "register" ? "active" : ""}
//                                 type="button"
//                                 onClick={() => setAuthMode("register")}
//                             >
//                                 Register
//                             </button>
//                         </div>

//                         {authMode === "register" && (
//                             <input
//                                 name="name"
//                                 value={authForm.name}
//                                 onChange={handleAuthChange}
//                                 placeholder="Full name"
//                                 required
//                             />
//                         )}
//                         <input
//                             name="email"
//                             value={authForm.email}
//                             onChange={handleAuthChange}
//                             placeholder="Email"
//                             type="email"
//                             required
//                         />
//                         <input
//                             name="password"
//                             value={authForm.password}
//                             onChange={handleAuthChange}
//                             placeholder="Password"
//                             type="password"
//                             required
//                         />
//                         {authMode === "register" && (
//                             <select name="role" value={authForm.role} onChange={handleAuthChange}>
//                                 <option value="USER">Job Seeker</option>
//                                 <option value="RECRUITER">Recruiter</option>
//                             </select>
//                         )}
//                         <button className="primary-button" type="submit">
//                             {authMode === "login" ? "Login" : "Create Account"}
//                         </button>
//                     </form>
//                 )}
//             </section>

//             {message && <p className="message">{message}</p>}

//             <section className="toolbar-panel">
//                 <div className="field">
//                     <label>Search</label>
//                     <input
//                         name="search"
//                         value={filters.search}
//                         onChange={handleFilterChange}
//                         placeholder="Title, company, keyword"
//                     />
//                 </div>
//                 <div className="field">
//                     <label>Skills</label>
//                     <input
//                         name="skills"
//                         value={filters.skills}
//                         onChange={handleFilterChange}
//                         placeholder="React, Java, SQL"
//                     />
//                 </div>
//                 <div className="field">
//                     <label>Interests</label>
//                     <input
//                         name="interests"
//                         value={filters.interests}
//                         onChange={handleFilterChange}
//                         placeholder="Analytics, UI Design"
//                     />
//                 </div>
//                 <div className="field">
//                     <label>Location</label>
//                     <input
//                         name="location"
//                         value={filters.location}
//                         onChange={handleFilterChange}
//                         placeholder="Remote, Bengaluru"
//                     />
//                 </div>
//                 <button className="primary-button" onClick={fetchJobs}>
//                     Search Jobs
//                 </button>
//             </section>

//             <section className="workspace-grid">
//                 <aside className="jobs-panel">
//                     <div className="section-heading">
//                         <h2>Job Listings</h2>
//                         <span>{loading ? "Loading" : `${jobs.length} found`}</span>
//                     </div>

//                     <div className="job-list">
//                         {jobs.map((job) => (
//                             <button
//                                 className={`job-row ${selectedJob?.id === job.id ? "active" : ""}`}
//                                 key={job.id}
//                                 onClick={() => loadJobDetails(job.id)}
//                             >
//                                 <span className="job-title">{job.title}</span>
//                                 <span>{job.company}</span>
//                                 <small>{job.location} | {job.jobType}</small>
//                             </button>
//                         ))}
//                     </div>
//                 </aside>

//                 <section className="detail-panel">
//                     {selectedJob ? (
//                         <>
//                             <div className="detail-header">
//                                 <div>
//                                     <p className="eyebrow">{selectedJob.company}</p>
//                                     <h2>{selectedJob.title}</h2>
//                                     <p>{selectedJob.location} | {selectedJob.jobType} | {selectedJob.salaryRange}</p>
//                                 </div>
//                             </div>

//                             <p className="description">{selectedJob.description}</p>

//                             <div className="chip-row">
//                                 {splitTags(selectedJob.skills).map((skill) => (
//                                     <span className="chip" key={skill}>{skill}</span>
//                                 ))}
//                             </div>

//                             <div className="detail-columns">
//                                 <div>
//                                     <h3>Responsibilities</h3>
//                                     <p>{selectedJob.responsibilities}</p>
//                                 </div>
//                                 <div>
//                                     <h3>Requirements</h3>
//                                     <p>{selectedJob.requirements}</p>
//                                 </div>
//                             </div>

//                             <form className="application-form" onSubmit={submitApplication}>
//                                 <h3>Apply for this position</h3>
//                                 <div className="form-grid">
//                                     <input
//                                         name="applicantName"
//                                         value={applicationForm.applicantName}
//                                         onChange={handleApplicationChange}
//                                         placeholder="Your name"
//                                         required
//                                     />
//                                     <input
//                                         name="applicantEmail"
//                                         value={applicationForm.applicantEmail}
//                                         onChange={handleApplicationChange}
//                                         placeholder="Email"
//                                         type="email"
//                                         required
//                                     />
//                                 </div>
//                                 <input
//                                     name="applicantSkills"
//                                     value={applicationForm.applicantSkills}
//                                     onChange={handleApplicationChange}
//                                     placeholder="Your skills"
//                                     required
//                                 />
//                                 <textarea
//                                     name="coverLetter"
//                                     value={applicationForm.coverLetter}
//                                     onChange={handleApplicationChange}
//                                     placeholder="Short cover letter"
//                                     rows="4"
//                                 />
//                                 <button className="primary-button" type="submit">
//                                     Submit Application
//                                 </button>
//                             </form>
//                         </>
//                     ) : (
//                         <div className="empty-state">No job selected.</div>
//                     )}
//                 </section>
//             </section>

//             <section className="bottom-grid">
//                 <form className="panel-form" onSubmit={createJob}>
//                     <div className="section-heading">
//                         <h2>Post a Job</h2>
//                     </div>
//                     <div className="form-grid">
//                         <input name="title" value={jobForm.title} onChange={handleJobChange} placeholder="Job title" required />
//                         <input name="company" value={jobForm.company} onChange={handleJobChange} placeholder="Company" required />
//                         <input name="location" value={jobForm.location} onChange={handleJobChange} placeholder="Location" required />
//                         <select name="jobType" value={jobForm.jobType} onChange={handleJobChange}>
//                             <option>Full-time</option>
//                             <option>Part-time</option>
//                             <option>Internship</option>
//                             <option>Contract</option>
//                             <option>Remote</option>
//                         </select>
//                         <input name="salaryRange" value={jobForm.salaryRange} onChange={handleJobChange} placeholder="Salary range" />
//                         <input name="skills" value={jobForm.skills} onChange={handleJobChange} placeholder="Required skills" required />
//                     </div>
//                     <input name="interests" value={jobForm.interests} onChange={handleJobChange} placeholder="Interests/categories" />
//                     <textarea name="description" value={jobForm.description} onChange={handleJobChange} placeholder="Job summary" rows="3" required />
//                     <textarea name="responsibilities" value={jobForm.responsibilities} onChange={handleJobChange} placeholder="Responsibilities" rows="3" />
//                     <textarea name="requirements" value={jobForm.requirements} onChange={handleJobChange} placeholder="Requirements" rows="3" />
//                     <button className="primary-button" type="submit">
//                         Post Job
//                     </button>
//                 </form>

//                 <section className="tracking-panel">
//                     <form onSubmit={trackApplications}>
//                         <div className="section-heading">
//                             <h2>Track Application Status</h2>
//                         </div>
//                         <div className="track-row">
//                             <input
//                                 value={trackEmail}
//                                 onChange={(event) => setTrackEmail(event.target.value)}
//                                 placeholder="Applicant email"
//                                 type="email"
//                             />
//                             <button className="primary-button" type="submit">
//                                 Track
//                             </button>
//                         </div>
//                     </form>

//                     <div className="application-list">
//                         {applications.map((application) => (
//                             <div className="application-card" key={application.id}>
//                                 <div>
//                                     <strong>{application.applicantName}</strong>
//                                     <span>{application.applicantEmail}</span>
//                                     <small>Job ID: {application.jobId}</small>
//                                 </div>
//                                 <select
//                                     value={application.status || "APPLIED"}
//                                     onChange={(event) => updateStatus(application.id, event.target.value)}
//                                 >
//                                     <option>APPLIED</option>
//                                     <option>UNDER_REVIEW</option>
//                                     <option>SHORTLISTED</option>
//                                     <option>REJECTED</option>
//                                     <option>HIRED</option>
//                                 </select>
//                             </div>
//                         ))}
//                     </div>
//                 </section>
//             </section>
//         </main>
//     );
// }

// function splitTags(value) {
//     if (!value) {
//         return [];
//     }

//     return value.split(",").map((item) => item.trim()).filter(Boolean);
// }

// export default Dashboard;
