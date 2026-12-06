import {
  getAllInterviewReports,
  getInterviewReportById,
  generateInterviewReport,
  getLatestInterviewReport,
  generateResumePdf,
  deleteInterviewReport,
  generateMyResumePdf
} from "../services/interview.api";
import { useContext } from "react";
import { InterviewContext } from "../interview.context";
import { toast } from "sonner";
import { pdf } from "@react-pdf/renderer";
import { ModernTemplate } from "../templates/ModernTemplate";

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error("useInterview must be used within an InterviewProvider");
  }

const { loading, setLoading, pdfLoading, setPdfLoading, report, setReport, reportList, setReportList, error, setError } = context;

  const generateReport = async ({
    jobDescription,
    resume,
    selfDescription,
  }) => {
    setLoading(true);
    setError("");  // Clear previous errors
    try {
      const generatedReport = await generateInterviewReport({
        jobDescription,
        resume,
        selfDescription,
      });
      setReport(generatedReport);
    } catch (error) {
      console.error("Error generating interview report:", error);
      if (error.response?.data?.code === "AI_MODEL_UNAVAILABLE") {
        const msg = error.response.data.message;
        setError(msg);
        throw new Error(msg);
      }
      if (error.response?.status === 503 || error.message?.includes("Service Unavailable")) {
        const msg = 'AI service is temporarily unavailable. Please try again in a few minutes.';
        setError(msg);
        throw new Error(msg)
      } else {
        const msg = "An error occurred while generating the report. Please try again.";
        setError(msg);
        throw new Error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const getReportById = async (id) => {
    setLoading(true);
    setError(""); // clear previous errors
    try {
      const reportData = await getInterviewReportById(id);
      setReport(reportData);
      setError(""); // clear error on success
    } catch (error) {
      console.error("Error fetching interview report by ID:", error);
      setError(
        error.response?.data?.message ||
          "An error occurred while fetching the report. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const getAllReports = async () => {
    setLoading(true);
    setError(""); // clear previous errors
    try {
      const reports = await getAllInterviewReports();
      setReportList(reports.data);
      setError(""); // clear error on success
    } catch (error) {
      console.error("Error fetching all interview reports:", error);
      setError(
        error.response?.data?.message ||
          "An error occurred while fetching the reports. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };


  const getLatestReport = async (userId) => {
    setLoading(true);
    setError(""); // clear previous errors
    try {
      const latestReportData = await getLatestInterviewReport(userId);
      setReport(latestReportData);
      setError(""); // clear error on success
    }
    catch (error) {
      console.error("Error fetching latest interview report:", error);
      let message = "An error occurred while fetching the latest report. Please try again.";
      if (error.response && error.response.status === 404) {
        message = "No interview reports found yet. Please create a new report to see your dashboard.";
      } else if (error.response && error.response.status >= 500) {
        message = "A server error occurred while fetching the latest report. Please try again later.";
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const fetchResumePdf = async (interviewId) => {
    setPdfLoading(true);
    setError("");
    try {
      const response = await generateResumePdf(interviewId);
      const blob = await pdf(<ModernTemplate data={response.data} />).toBlob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "resume.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setError("");
      toast.success("Resume PDF downloaded successfully!");
    } catch (error) {
      console.error("Error generating resume PDF:", error);
      const message = error.response?.data?.message;
      const alertMessage =
        error.response?.data?.code === "AI_MODEL_UNAVAILABLE"
          ? message
          : "An error occurred while generating the resume PDF. Please try again.";
      setError(alertMessage);
      toast.error(alertMessage);
    } finally {
      setPdfLoading(false);
    }
  };

  const deleteReport = async (reportId) => {
    try {
      await deleteInterviewReport(reportId);
      // Remove the deleted report from the list
      setReportList((prevList) => prevList.filter((report) => report._id !== reportId));
      // Also clear the currently displayed report if it's the one being deleted
      setReport((prev) => (prev?.data?._id === reportId ? null : prev));
      toast.success("Interview report deleted successfully!");
    } catch (error) {
      console.error("Error deleting interview report:", error);
      setError("An error occurred while deleting the report. Please try again.");
    }
  };


  const generateMyResume = async (selfDescription) => {
    setPdfLoading(true);
    try {
      const response = await generateMyResumePdf(selfDescription);
      const blob = await pdf(<ModernTemplate data={response.data} />).toBlob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "resume.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Resume PDF generated and downloaded successfully!");
    } catch (error) {
      console.error("Error generating my resume PDF:", error);
      const message = error.response?.data?.message;
      const alertMessage =
        error.response?.data?.code === "AI_MODEL_UNAVAILABLE"
          ? message
          : "An error occurred while generating the resume PDF. Please try again.";
      toast.error(alertMessage);
      setError(alertMessage);
    } finally {
      setPdfLoading(false);
    }
  };
  return {
    loading,
    setLoading,
    pdfLoading,
    setPdfLoading,
    report,
    reportList,
    error,
    setError,
    generateReport,
    getReportById,
    getAllReports,
    getLatestReport,
    fetchResumePdf,
    deleteReport,
    generateMyResume
  };
};
