export default interface Problem {
    id: string;
    question: string;
    year: number;
    timeAdded: number;
    lastEdited: number;
    courseId: string;
    topicId: number;
    problemTypeId: number;
}