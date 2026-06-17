import React from "react";
import { useParams } from "react-router-dom";
import ExamQuestGame from "../Game/ExamQuestGame";

const GroupMockTest = () => {
  const { id } = useParams();
  return <ExamQuestGame groupExamId={id} />;
};

export default GroupMockTest;