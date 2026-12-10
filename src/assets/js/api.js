import axios from "axios";

export const getSingleCase = (id) => {
  return axios.get('PerformanceCase/getPerformanceCaseFrontAsync', {
    params: {
      PerformanceCaseId: id,
    },
  });
};

export const getCaseList = (param) => {
  return axios.get('PerformanceCase/getPerformanceCaseFrontPageAsync', {
    params: {
      Type: param.type,
      PerformanceCaseId: param.performanceCaseId,
      Keyword: param.keyword,
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
    },
  });
};

export const postMailData = (param) => {
  return axios.post('Mail/postSendEmailAsync', param);
};
